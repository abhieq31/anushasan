import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { env, pipeline } from "@huggingface/transformers";
import type { ChapterInfo, GitaVerse } from "../lib/types.ts";

const ROOT = process.cwd();
const MODELS_DIR = path.join(ROOT, "public", "models");
const OUT_BIN = path.join(ROOT, "public", "data", "sandesh-embeddings.i8");
const OUT_META = path.join(ROOT, "data", "sandesh-embeddings-meta.json");
const DIM = 384;

env.allowRemoteModels = false;
env.allowLocalModels = true;
env.localModelPath = `${MODELS_DIR}${path.sep}`;

async function main(): Promise<void> {
  const verses = JSON.parse(
    fs.readFileSync(path.join(ROOT, "data", "gita.json"), "utf8")
  ) as GitaVerse[];
  const chapters = JSON.parse(
    fs.readFileSync(path.join(ROOT, "data", "chapters.json"), "utf8")
  ) as ChapterInfo[];
  const wfw = JSON.parse(
    fs.readFileSync(path.join(ROOT, "data", "word-for-word.json"), "utf8")
  ) as Record<string, string>;
  const chTitleByNum = new Map<number, string>(chapters.map((c) => [c.chapter, c.titleEn]));

  if (verses.length !== 700) {
    throw new Error(`Expected 700 verses, got ${verses.length}`);
  }

  console.log("Loading local bge-micro-v2 (q8) from public/models/bge-micro-v2/...");
  const extractor = await pipeline("feature-extraction", "bge-micro-v2", {
    dtype: "q8",
    local_files_only: true,
  });

  const quantized = new Int8Array(verses.length * DIM);
  for (let i = 0; i < verses.length; i++) {
    const v = verses[i];
    if (!v) continue;
    const chTitle = chTitleByNum.get(v.chapter) ?? "";
    const glossSnippet = (wfw[v.id] ?? "").slice(0, 200);
    const input = `Bhagavad Gita ${v.id} (${chTitle}), ${v.speaker}: ${v.translation_en} ${glossSnippet}`;
    const out = await extractor(input, { pooling: "mean", normalize: true });
    const data = out.data as Float32Array;
    if (data.length !== DIM) {
      throw new Error(`Expected embedding dim ${DIM} for ${v.id}, got ${data.length}`);
    }
    const offset = i * DIM;
    for (let d = 0; d < DIM; d++) {
      const scaled = Math.round((data[d] ?? 0) * 127);
      quantized[offset + d] = Math.max(-127, Math.min(127, scaled));
    }
    if ((i + 1) % 100 === 0 || i + 1 === verses.length) {
      console.log(`Embedded ${i + 1}/${verses.length} verses`);
    }
  }

  const rawBuf = Buffer.from(quantized.buffer, quantized.byteOffset, quantized.byteLength);
  fs.mkdirSync(path.dirname(OUT_BIN), { recursive: true });
  fs.writeFileSync(OUT_BIN, rawBuf);
  const sha256 = crypto.createHash("sha256").update(rawBuf).digest("hex");

  const meta = {
    model: "TaylorAI/bge-micro-v2",
    revision: "3edf6d7de0faa426b09780416fe61009f26ae589",
    dtype: "q8",
    quantization: "int8-l2-scaled-127",
    dim: DIM,
    count: verses.length,
    bytes: rawBuf.byteLength,
    sha256,
  };
  fs.writeFileSync(OUT_META, `${JSON.stringify(meta, null, 2)}\n`, "utf8");
  console.log(`Wrote ${OUT_BIN} (${rawBuf.byteLength} bytes, sha256=${sha256})`);
  console.log(`Wrote ${OUT_META}`);
}

main().catch((err: unknown) => {
  console.error("build-sandesh-embeddings failed:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
