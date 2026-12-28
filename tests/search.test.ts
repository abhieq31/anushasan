import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { searchVerses } from "../lib/search.ts";
import type { GitaVerse } from "../lib/types.ts";

const ROOT = process.cwd();
const verses = JSON.parse(fs.readFileSync(path.join(ROOT, "data/gita.json"), "utf8")) as GitaVerse[];
const wfw = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/word-for-word.json"), "utf8")
) as Record<string, string>;

describe("offline Gita search", () => {
  it("finds exact verse reference with both dot and colon notation", () => {
    const dot = searchVerses("2.47", verses, wfw);
    assert.equal(dot[0]?.verse.id, "2.47");
    assert.equal(dot[0]?.matchedIn, "reference");

    const colon = searchVerses("13:1", verses, wfw);
    assert.equal(colon[0]?.verse.id, "13.1");
  });

  it("matches English text, diacritic-insensitive IAST, Devanagari, and 1905 word-for-word glosses", () => {
    const en = searchVerses("business is with the action only", verses, wfw);
    assert.equal(en[0]?.verse.id, "2.47");

    const iast = searchVerses("karmanyevadhikaraste", verses, wfw);
    assert.equal(iast[0]?.verse.id, "2.47");

    const sa = searchVerses("कर्मण्येवाधिकारस्ते", verses, wfw);
    assert.equal(sa[0]?.verse.id, "2.47");

    const gloss = searchVerses("dharmaksetre", verses, wfw);
    assert.ok(gloss.some((r) => r.verse.id === "1.1"));

    const speaker = searchVerses("dhritarashtra", verses, wfw);
    assert.ok(speaker.some((r) => r.verse.id === "1.1" && r.verse.speaker === "Dhritarashtra"));
  });

  it("returns empty array for blank query", () => {
    assert.deepEqual(searchVerses("   ", verses, wfw), []);
  });
});
