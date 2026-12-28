import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import type { AttributeDefinition, ChapterInfo, GitaVerse } from "../lib/types.ts";
import { CHAPTER_13_SPOT_CHECKS, validateGitaData } from "../scripts/validate-gita.ts";

const ROOT = process.cwd();

describe("gita.json, today-pool.json, chapters.json, attributes.json, and sources.lock.json validation", () => {
  it("passes full schema, 18-chapter/700-verse count, today-pool, public copy, markup, IAST, and Ch.13 spot-checks", () => {
    const res = validateGitaData(ROOT);
    assert.equal(res.chapterCount, 18);
    assert.equal(res.verseCount, 700);
    assert.equal(res.wordForWordCount, 700);
    assert.equal(res.todayPoolCount, 29);
    assert.equal(res.spotChecksPassed, CHAPTER_13_SPOT_CHECKS.length);
    assert.equal(res.attributeCount, 10);
  });

  it("keeps one_line and orders strictly empty in data/attributes.json and applies updated seed verses", () => {
    const attrs = JSON.parse(
      fs.readFileSync(path.join(ROOT, "data/attributes.json"), "utf8")
    ) as AttributeDefinition[];
    const byKey = new Map<string, AttributeDefinition>(attrs.map((a) => [a.key, a]));
    for (const attr of attrs) {
      assert.equal(attr.one_line, "", `Expected empty one_line for ${attr.key}`);
      assert.deepEqual(attr.orders, [], `Expected empty orders for ${attr.key}`);
    }
    assert.deepEqual(byKey.get("decision")?.verses, ["2.3", "2.31", "18.63", "18.73"]);
    assert.deepEqual(byKey.get("loyalty")?.verses, ["3.35", "9.22"]);
    assert.deepEqual(byKey.get("human_touch")?.verses, ["12.13", "16.2"]);
    assert.deepEqual(byKey.get("character")?.verses, ["6.5", "6.6", "16.1", "16.2", "16.3"]);
    assert.deepEqual(byKey.get("physical_courage")?.verses, ["2.14", "2.56", "16.1"]);
    assert.deepEqual(byKey.get("self_confession")?.verses, ["2.62", "2.63"]);
  });

  it("generates 18 chapter entries summing to 700 verses with Sanskrit, IAST, and Besant English titles", () => {
    const chapters = JSON.parse(
      fs.readFileSync(path.join(ROOT, "data/chapters.json"), "utf8")
    ) as ChapterInfo[];
    assert.equal(chapters.length, 18);
    assert.equal(
      chapters.reduce((sum, c) => sum + c.verseCount, 0),
      700
    );
    assert.equal(chapters[0]?.titleEn, "The Despondency of Arjuna");
    assert.equal(chapters[1]?.titleEn, "Yoga by the Sankhya");
    assert.equal(chapters[7]?.titleEn, "The Yoga of the Indestructible Supreme Eternal");
    assert.equal(chapters[17]?.titleEn, "The Yoga of Liberation by Renunciation");
    assert.equal(fs.existsSync(path.join(ROOT, "data/ERRATA.md")), true);
  });

  it("pins expo, expo-router, and react-native-web to exact semver versions", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    for (const name of ["expo", "expo-router", "react-native-web"]) {
      const ver = pkg.dependencies[name] ?? "";
      assert.match(ver, /^\d+\.\d+\.\d+$/, `Expected exact semver for ${name}, got "${ver}"`);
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
