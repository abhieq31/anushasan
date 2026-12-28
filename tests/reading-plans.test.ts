import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { formatEnglishWordMeanings } from "../lib/english-wfw.ts";
import { getPlanProgress, READING_PLANS } from "../lib/reading-plans.ts";
import type { GitaVerse } from "../lib/types.ts";

const ROOT = process.cwd();
const DEVANAGARI_RE = /[\u0900-\u097F]/;

describe("English-only word meanings and offline reading plans", () => {
  it("strips all Devanagari characters from all 700 Bhagavan Das word-for-word glosses", () => {
    const wfw = JSON.parse(
      fs.readFileSync(path.join(ROOT, "data/word-for-word.json"), "utf8")
    ) as Record<string, string>;
    const ids = Object.keys(wfw);
    assert.equal(ids.length, 700);

    for (const id of ids) {
      const cleaned = formatEnglishWordMeanings(wfw[id] ?? "");
      assert.ok(cleaned.length > 0, `Expected non-empty English meanings for ${id}`);
      const joined = cleaned.join(" · ");
      assert.equal(
        DEVANAGARI_RE.test(joined),
        false,
        `Found Devanagari in formatted English meanings for ${id}: ${joined}`
      );
    }

    const v247 = formatEnglishWordMeanings(wfw["2.47"] ?? "");
    assert.ok(v247.some((p) => p.includes("in the action")));
    assert.ok(!v247.some((p) => p === "m not"));
  });

  it("defines 3 valid reading plans with exact lengths (63, 42, 700) and zero duplicates", () => {
    const gita = JSON.parse(
      fs.readFileSync(path.join(ROOT, "data/gita.json"), "utf8")
    ) as GitaVerse[];
    const validIds = new Set<string>(gita.map((v) => v.id));

    assert.equal(READING_PLANS.length, 3);

    const byId = new Map(READING_PLANS.map((p) => [p.id, p]));
    const plan21 = byId.get("gita-21-days");
    const plan42 = byId.get("essential-42");
    const planWhole = byId.get("whole-gita");

    assert.ok(plan21 && plan42 && planWhole);
    assert.equal(plan21.verseIds.length, 63);
    assert.equal(plan42.verseIds.length, 42);
    assert.equal(planWhole.verseIds.length, 700);

    for (const plan of READING_PLANS) {
      const seen = new Set<string>();
      for (const id of plan.verseIds) {
        assert.ok(validIds.has(id), `Invalid verse ID ${id} in plan ${plan.id}`);
        assert.equal(seen.has(id), false, `Duplicate verse ID ${id} in plan ${plan.id}`);
        seen.add(id);
      }
    }
  });

  it("computes reading plan progress accurately as verses are read", () => {
    const plan21 = READING_PLANS[0];
    assert.ok(plan21);

    const p0 = getPlanProgress(plan21, new Set());
    assert.equal(p0.completedCount, 0);
    assert.equal(p0.totalCount, 63);
    assert.equal(p0.currentDay, 1);
    assert.equal(p0.totalDays, 21);
    assert.equal(p0.nextUnreadVerseId, plan21.verseIds[0]);
    assert.equal(p0.todayVerseIds.length, 3);

    const day1Done = new Set<string>(plan21.verseIds.slice(0, 3));
    const p1 = getPlanProgress(plan21, day1Done);
    assert.equal(p1.completedCount, 3);
    assert.equal(p1.currentDay, 2);
    assert.equal(p1.nextUnreadVerseId, plan21.verseIds[3]);

    const allDone = new Set<string>(plan21.verseIds);
    const pAll = getPlanProgress(plan21, allDone);
    assert.equal(pAll.completedCount, 63);
    assert.equal(pAll.currentDay, 21);
  });
});
