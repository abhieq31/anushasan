import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { buildSandeshIndex, querySandesh, type SandeshConcern } from "../lib/sandesh.ts";
import type { ChapterInfo, GitaVerse } from "../lib/types.ts";

interface EvalCase {
  query: string;
  expected: string[];
}

const ROOT = process.cwd();
const verses = JSON.parse(fs.readFileSync(path.join(ROOT, "data/gita.json"), "utf8")) as GitaVerse[];
const chapters = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/chapters.json"), "utf8")
) as ChapterInfo[];
const wfw = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/word-for-word.json"), "utf8")
) as Record<string, string>;
const concerns = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/sandesh-concerns.json"), "utf8")
) as SandeshConcern[];
const evalCases = JSON.parse(
  fs.readFileSync(path.join(ROOT, "tests/sandesh-eval.json"), "utf8")
) as EvalCase[];

describe("Gita Sandesh concern map and BM25 retrieval", () => {
  it("contains 40 valid concerns referencing real verses with non-empty why lines", () => {
    const validIds = new Set(verses.map((v) => v.id));
    assert.equal(concerns.length, 40);
    const seen = new Set<string>();
    for (const c of concerns) {
      assert.ok(c.id.trim().length > 0);
      assert.ok(!seen.has(c.id), `Duplicate concern id: ${c.id}`);
      seen.add(c.id);
      assert.ok(c.title.trim().length > 0);
      assert.ok(c.keywords.length >= 3, `Concern ${c.id} has too few keywords`);
      assert.ok(c.verses.length >= 3, `Concern ${c.id} has fewer than 3 verses`);
      for (const cv of c.verses) {
        assert.ok(validIds.has(cv.id), `Concern ${c.id} references unknown verse ${cv.id}`);
        assert.ok(cv.why.trim().length >= 15, `Concern ${c.id} verse ${cv.id} has short why`);
      }
    }
  });

  it("achieves >= 80% top-3 accuracy on the 40-query eval suite (BM25 + concern map)", () => {
    assert.equal(evalCases.length, 40);
    const index = buildSandeshIndex(verses, chapters, wfw, concerns);
    let hits = 0;
    for (const ec of evalCases) {
      const top = querySandesh(ec.query, index, 3);
      assert.equal(top.length, 3, `Expected 3 results for "${ec.query}"`);
      if (top.some((r) => ec.expected.includes(r.verse.id))) {
        hits += 1;
      }
    }
    const accuracy = hits / evalCases.length;
    console.log(`Sandesh BM25 + map top-3 accuracy: ${hits}/${evalCases.length} (${(accuracy * 100).toFixed(1)}%)`);
    assert.ok(accuracy >= 0.8, `Expected >= 80% top-3 accuracy, got ${(accuracy * 100).toFixed(1)}%`);
  });

  it("falls back to factual metadata why lines for unmapped lexical queries", () => {
    const index = buildSandeshIndex(verses, chapters, wfw, concerns);
    const res = querySandesh("tortoise withdraws limbs", index, 3);
    assert.ok(res.length > 0);
    assert.ok(res.some((r) => r.verse.id === "2.58"));
  });
});
