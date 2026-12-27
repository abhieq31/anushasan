import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  getCyclePermutation,
  getDailyAssignment,
  getDayIndexFromLocalDate,
  getLocalDateParts,
  getPendingDays,
  isReportUnlocked,
} from "../lib/daily.ts";
import type { AttributeDefinition, GitaVerse } from "../lib/types.ts";

const ROOT = process.cwd();
const attributes = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/attributes.json"), "utf8")
) as AttributeDefinition[];
const verses = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/gita.json"), "utf8")
) as GitaVerse[];
const versesById = new Map<string, GitaVerse>(verses.map((v) => [v.id, v]));

describe("daily logic — local date, midnight, DST, and extreme timezones", () => {
  it("maps epoch 2025-01-01 to dayIndex 0 and attribute 1 (index 0)", () => {
    const idx = getDayIndexFromLocalDate(2025, 1, 1);
    assert.equal(idx, 0);
    const res = getDailyAssignment(new Date("2025-01-01T00:00:00Z"), attributes, versesById, "UTC");
    assert.equal(res.dateKey, "2025-01-01");
    assert.equal(res.dayIndex, 0);
    assert.equal(res.attributeIndex, 0);
    assert.equal(res.attribute.key, "professional_knowledge");
  });

  it("advances exactly at local midnight (23:59:59.999 -> 00:00:00.000) in Asia/Kolkata", () => {
    // 2026-12-27 23:59:59.999 IST == 2026-12-27T18:29:59.999Z
    const before = new Date("2026-12-27T18:29:59.999Z");
    const after = new Date("2026-12-27T18:30:00.000Z");

    const a = getDailyAssignment(before, attributes, versesById, "Asia/Kolkata");
    const b = getDailyAssignment(after, attributes, versesById, "Asia/Kolkata");

    assert.equal(a.dateKey, "2026-12-27");
    assert.equal(b.dateKey, "2026-12-28");
    assert.equal(b.dayIndex - a.dayIndex, 1);
    assert.equal(b.attributeIndex, (a.attributeIndex + 1) % 10);
  });

  it("advances exactly by 1 day across US Pacific DST spring-forward (2026-03-08)", () => {
    // 2026-03-07 23:59:59 PST (UTC-8) -> 2026-03-08 00:00:00 PST
    const satNight = new Date("2026-03-08T07:59:59.000Z");
    const sunStart = new Date("2026-03-08T08:00:00.000Z");
    // 2026-03-08 23:59:59 PDT (UTC-7) -> 2026-03-09 00:00:00 PDT (23-hour day)
    const sunNight = new Date("2026-03-09T06:59:59.000Z");
    const monStart = new Date("2026-03-09T07:00:00.000Z");

    const r1 = getDailyAssignment(satNight, attributes, versesById, "America/Los_Angeles");
    const r2 = getDailyAssignment(sunStart, attributes, versesById, "America/Los_Angeles");
    const r3 = getDailyAssignment(sunNight, attributes, versesById, "America/Los_Angeles");
    const r4 = getDailyAssignment(monStart, attributes, versesById, "America/Los_Angeles");

    assert.equal(r1.dateKey, "2026-03-07");
    assert.equal(r2.dateKey, "2026-03-08");
    assert.equal(r3.dateKey, "2026-03-08");
    assert.equal(r4.dateKey, "2026-03-09");
    assert.equal(r2.dayIndex - r1.dayIndex, 1);
    assert.equal(r3.dayIndex, r2.dayIndex);
    assert.equal(r3.verse.id, r2.verse.id);
    assert.equal(r4.dayIndex - r3.dayIndex, 1);
  });

  it("advances exactly by 1 day across US Pacific DST fall-back (2026-11-01)", () => {
    // 2026-11-01 is a 25-hour day in America/Los_Angeles (01:00-01:59 repeats)
    const sunStart = new Date("2026-11-01T07:00:00.000Z"); // 00:00 PDT
    const sunRepeat = new Date("2026-11-01T09:30:00.000Z"); // 01:30 PST
    const sunEnd = new Date("2026-11-02T07:59:59.000Z"); // 23:59 PST
    const monStart = new Date("2026-11-02T08:00:00.000Z"); // 00:00 PST

    const r1 = getDailyAssignment(sunStart, attributes, versesById, "America/Los_Angeles");
    const r2 = getDailyAssignment(sunRepeat, attributes, versesById, "America/Los_Angeles");
    const r3 = getDailyAssignment(sunEnd, attributes, versesById, "America/Los_Angeles");
    const r4 = getDailyAssignment(monStart, attributes, versesById, "America/Los_Angeles");

    assert.equal(r1.dateKey, "2026-11-01");
    assert.equal(r2.dateKey, "2026-11-01");
    assert.equal(r3.dateKey, "2026-11-01");
    assert.equal(r4.dateKey, "2026-11-02");
    assert.equal(r2.verse.id, r1.verse.id);
    assert.equal(r3.verse.id, r1.verse.id);
    assert.equal(r4.dayIndex - r3.dayIndex, 1);
  });

  it("handles extreme timezones (Pacific/Kiritimati UTC+14 vs America/Los_Angeles UTC-8) accurately", () => {
    // At 2026-12-27T12:00:00Z:
    //   LA (UTC-8)        -> 2026-12-27 04:00
    //   UTC               -> 2026-12-27 12:00
    //   Asia/Kolkata      -> 2026-12-27 17:30
    //   Pacific/Kiritimati-> 2026-12-28 02:00 (next day!)
    const instant = new Date("2026-12-27T12:00:00.000Z");
    const la = getDailyAssignment(instant, attributes, versesById, "America/Los_Angeles");
    const utc = getDailyAssignment(instant, attributes, versesById, "UTC");
    const ist = getDailyAssignment(instant, attributes, versesById, "Asia/Kolkata");
    const kir = getDailyAssignment(instant, attributes, versesById, "Pacific/Kiritimati");

    assert.equal(la.dateKey, "2026-12-27");
    assert.equal(utc.dateKey, "2026-12-27");
    assert.equal(ist.dateKey, "2026-12-27");
    assert.equal(kir.dateKey, "2026-12-28");

    // Same local date across timezones yields identical attribute & verse
    assert.equal(la.attribute.key, utc.attribute.key);
    assert.equal(la.verse.id, utc.verse.id);
    assert.equal(ist.verse.id, utc.verse.id);

    // Kiritimati sees the next local date (+1 dayIndex)
    assert.equal(kir.dayIndex - la.dayIndex, 1);

    // When LA reaches 2026-12-28, LA sees the exact same verse Kiritimati saw earlier
    const laNextDay = getDailyAssignment(
      new Date("2026-12-28T10:00:00.000Z"),
      attributes,
      versesById,
      "America/Los_Angeles"
    );
    assert.equal(laNextDay.dateKey, "2026-12-28");
    assert.equal(laNextDay.attribute.key, kir.attribute.key);
    assert.equal(laNextDay.verse.id, kir.verse.id);
  });

  it("handles Kiritimati midnight (UTC+14 -> 10:00 UTC) and avoids hour 24", () => {
    const before = getLocalDateParts(new Date("2026-12-27T09:59:59.000Z"), "Pacific/Kiritimati");
    const after = getLocalDateParts(new Date("2026-12-27T10:00:00.000Z"), "Pacific/Kiritimati");
    assert.equal(before.dateKey, "2026-12-27");
    assert.equal(before.hour, 23);
    assert.equal(after.dateKey, "2026-12-28");
    assert.equal(after.hour, 0);
  });

  it("rotates strictly 1 -> 10 across 365 consecutive days and handles pre-epoch dates", () => {
    const startUtc = Date.UTC(2024, 11, 1); // 2024-12-01 (pre-epoch)
    let prevAttr = -1;
    for (let d = 0; d < 365; d++) {
      const dt = new Date(startUtc + d * 86_400_000);
      const res = getDailyAssignment(dt, attributes, versesById, "UTC");
      if (prevAttr !== -1) {
        assert.equal(res.attributeIndex, (prevAttr + 1) % 10);
      }
      prevAttr = res.attributeIndex;
    }
  });

  it("produces zero repeats within every cycle and avoids back-to-back cycle boundary repeats when L > 1", () => {
    for (const attr of attributes) {
      const len = attr.verses.length;
      let prevLast: number | null = null;
      for (let cycle = -5; cycle < 30; cycle++) {
        const perm = getCyclePermutation(len, `${attr.key}:verses`, cycle);
        assert.equal(perm.length, len);
        assert.equal(new Set(perm).size, len, `Repeat inside cycle ${cycle} for ${attr.key}`);
        if (len > 1 && prevLast !== null) {
          assert.notEqual(
            perm[0],
            prevLast,
            `Back-to-back repeat across cycle boundary ${cycle - 1}->${cycle} for ${attr.key}`
          );
        }
        prevLast = perm[len - 1] ?? null;
      }
    }
  });

  it("covers all verses of each attribute across a full 10 * L day window without repeats", () => {
    for (let attrIdx = 0; attrIdx < attributes.length; attrIdx++) {
      const attr = attributes[attrIdx];
      if (!attr) {
        assert.fail(`Missing attribute at index ${attrIdx}`);
      }
      const seen = new Set<string>();
      for (let occ = 0; occ < attr.verses.length; occ++) {
        const dayIndex = occ * 10 + attrIdx;
        const dt = new Date(Date.UTC(2025, 0, 1 + dayIndex));
        const res = getDailyAssignment(dt, attributes, versesById, "UTC");
        assert.equal(res.attribute.key, attr.key);
        assert.equal(seen.has(res.verse.id), false, `Repeated ${res.verse.id} in ${attr.key}`);
        seen.add(res.verse.id);
      }
      assert.equal(seen.size, attr.verses.length);
    }
  });
});

describe("report unlock (19:00 local) and decision pending days", () => {
  it("unlocks Report at exactly 19:00 local time", () => {
    // 18:59 IST == 13:29 UTC, 19:00 IST == 13:30 UTC
    assert.equal(isReportUnlocked(new Date("2026-12-27T13:29:59Z"), "Asia/Kolkata"), false);
    assert.equal(isReportUnlocked(new Date("2026-12-27T13:30:00Z"), "Asia/Kolkata"), true);
    assert.equal(isReportUnlocked(new Date("2026-12-27T15:30:00Z"), "Asia/Kolkata"), true); // 21:00 IST
    assert.equal(isReportUnlocked(new Date("2026-12-27T18:30:00Z"), "Asia/Kolkata"), false); // 00:00 IST
    // Verify LA DST boundary
    assert.equal(isReportUnlocked(new Date("2026-07-15T01:59:59Z"), "America/Los_Angeles"), false); // 18:59 PDT
    assert.equal(isReportUnlocked(new Date("2026-07-15T02:00:00Z"), "America/Los_Angeles"), true); // 19:00 PDT
  });

  it("calculates pending days accurately including leap years and clamps negative diffs to 0", () => {
    assert.equal(getPendingDays("2026-12-27", "2026-12-27"), 0);
    assert.equal(getPendingDays("2026-12-25", "2026-12-27"), 2);
    assert.equal(getPendingDays("2024-02-28", "2024-03-01"), 2); // leap year 2024
    assert.equal(getPendingDays("2025-02-28", "2025-03-01"), 1); // non-leap year 2025
    assert.equal(getPendingDays("2026-12-30", "2026-12-27"), 0); // clock moved backwards
  });
});
