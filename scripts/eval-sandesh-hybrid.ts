import fs from "node:fs";
import path from "node:path";
import { env, pipeline } from "@huggingface/transformers";
import {
  buildSandeshIndex,
  querySandesh,
  type SandeshConcern,
} from "../lib/sandesh.ts";
import type { ChapterInfo, GitaVerse } from "../lib/types.ts";

interface EvalCase {
  query: string;
  expected: string[];
}

const ROOT = process.cwd();
const MODELS_DIR = path.join(ROOT, "public", "models");
const OUT_REPORT = path.join(ROOT, "data", "SANDESH_EVAL.md");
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
  const concerns = JSON.parse(
    fs.readFileSync(path.join(ROOT, "data", "sandesh-concerns.json"), "utf8")
  ) as SandeshConcern[];
  const evalCases = JSON.parse(
    fs.readFileSync(path.join(ROOT, "tests", "sandesh-eval.json"), "utf8")
  ) as EvalCase[];

  const embBuf = fs.readFileSync(path.join(ROOT, "public", "data", "sandesh-embeddings.i8"));
  const embeddingsI8 = new Int8Array(embBuf.buffer, embBuf.byteOffset, embBuf.byteLength);
  const index = buildSandeshIndex(verses, chapters, wfw, concerns);

  const extractor = await pipeline("feature-extraction", "bge-micro-v2", {
    dtype: "q8",
    local_files_only: true,
  });

  let bm25Hits = 0;
  let hybridHits = 0;
  const rows: string[] = [];

  for (let i = 0; i < evalCases.length; i++) {
    const ec = evalCases[i];
    if (!ec) continue;
    const bm25Top = querySandesh(ec.query, index, 3, null).map((r) => r.verse.id);
    const out = await extractor(ec.query, { pooling: "mean", normalize: true });
    const qVec = out.data as Float32Array;
    const hybridTop = querySandesh(ec.query, index, 3, {
      queryVec: qVec,
      embeddingsI8,
      dim: DIM,
    }).map((r) => r.verse.id);

    const bHit = bm25Top.some((id) => ec.expected.includes(id));
    const hHit = hybridTop.some((id) => ec.expected.includes(id));
    if (bHit) bm25Hits += 1;
    if (hHit) hybridHits += 1;
    rows.push(
      `| ${i + 1} | ${ec.query} | \`${ec.expected.join(", ")}\` | \`${bm25Top.join(", ")}\` (${bHit ? "PASS" : "MISS"}) | \`${hybridTop.join(", ")}\` (${hHit ? "PASS" : "MISS"}) |`
    );
  }

  const total = evalCases.length;
  const bm25Pct = ((bm25Hits / total) * 100).toFixed(1);
  const hybridPct = ((hybridHits / total) * 100).toFixed(1);

  const md = [
    "# Gita Sandesh — 40-Query Evaluation Report",
    "",
    `- **Concerns:** ${concerns.length} curated entries in \`data/sandesh-concerns.json\``,
    `- **Queries:** ${total} natural-language cases in \`tests/sandesh-eval.json\``,
    `- **Embedding model:** \`TaylorAI/bge-micro-v2\` (\`q8\`, rev \`3edf6d7de0faa426b09780416fe61009f26ae589\`, MIT)`,
    `- **BM25 + Concern Map Top-3 Accuracy:** **${bm25Hits}/${total} (${bm25Pct}%)** (target >= 80%)`,
    `- **Hybrid (BM25 + Concern + bge-micro-v2) Top-3 Accuracy:** **${hybridHits}/${total} (${hybridPct}%)** (target >= 80%)`,
    "",
    "| # | Query | Expected (any) | BM25 + Map Top-3 | Hybrid Top-3 |",
    "|---:|---|---|---|---|",
    ...rows,
    "",
  ].join("\n");

  fs.writeFileSync(OUT_REPORT, md, "utf8");
  console.log(`BM25 + Map Top-3: ${bm25Hits}/${total} (${bm25Pct}%)`);
  console.log(`Hybrid Top-3: ${hybridHits}/${total} (${hybridPct}%)`);
  console.log(`Wrote ${OUT_REPORT}`);

  if (bm25Hits / total < 0.8 || hybridHits / total < 0.8) {
    process.exit(1);
  }
}

main().catch((err: unknown) => {
  console.error("eval-sandesh-hybrid failed:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
