import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { AttributeDefinition, GitaVerse } from "../lib/types.ts";
import { CHAPTER_13_SPOT_CHECKS, validateGitaData } from "../scripts/validate-gita.ts";

const ROOT = process.cwd();

describe("gita.json, attributes.json, and sources.lock.json validation", () => {
  it("passes full schema, 18-chapter/700-verse count, markup, IAST, and Ch.13 spot-checks", () => {
    const res = validateGitaData(ROOT);
    assert.equal(res.chapterCount, 18);
    assert.equal(res.verseCount, 700);
    assert.equal(res.spotChecksPassed, CHAPTER_13_SPOT_CHECKS.length);
    assert.equal(res.attributeCount, 10);
  });

  it("keeps one_line and orders strictly empty in data/attributes.json for user curation", () => {
    const attrs = JSON.parse(
      fs.readFileSync(path.join(ROOT, "data/attributes.json"), "utf8")
    ) as AttributeDefinition[];
    for (const attr of attrs) {
      assert.equal(attr.one_line, "", `Expected empty one_line for ${attr.key}`);
      assert.deepEqual(attr.orders, [], `Expected empty orders for ${attr.key}`);
    }
  });

  it("re-keys Chapter 13 from Besant (2)..(35) to 13.1..13.34 and omits variant (1)", () => {
    const verses = JSON.parse(
      fs.readFileSync(path.join(ROOT, "data/gita.json"), "utf8")
    ) as GitaVerse[];
    const ch13 = verses.filter((v) => v.chapter === 13);
    assert.equal(ch13.length, 34);
    for (let i = 0; i < ch13.length; i++) {
      const v = ch13[i];
      if (!v) {
        assert.fail(`Missing chapter 13 verse at index ${i}`);
      }
      assert.equal(v.id, `13.${i + 1}`);
      assert.ok(
        v.source.includes(`Besant (${i + 2})`),
        `Expected ${v.id} to cite Besant (${i + 2}), got ${v.source}`
      );
    }
  });
});
