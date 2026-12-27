import fs from "node:fs";
import path from "node:path";
import { devanagariToIast } from "../lib/iast.ts";
import type { AttributeDefinition, GitaVerse, SourcesLock } from "../lib/types.ts";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const GITA_PATH = path.join(DATA_DIR, "gita.json");
const ATTRIBUTES_PATH = path.join(DATA_DIR, "attributes.json");
const LOCK_PATH = path.join(DATA_DIR, "sources.lock.json");

const EXPECTED_CHAPTER_COUNTS: readonly number[] = [
  47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78,
];

interface SpotCheck {
  id: string;
  sanskritContains: string;
  englishContains: string;
  englishMustNotContain?: string;
}

export const CHAPTER_13_SPOT_CHECKS: readonly SpotCheck[] = [
  {
    id: "13.1",
    sanskritContains: "इदं शरीरं कौन्तेय",
    englishContains: "This body, son of Kuntî, is called the Field",
    englishMustNotContain: "Matter and Spirit",
  },
  {
    id: "13.9",
    sanskritContains: "असक्तिरनभिष्वङ्गः",
    englishContains: "absence of self-identification with son, wife or home",
  },
  {
    id: "13.17",
    sanskritContains: "ज्योतिषामपि तज्ज्योतिस्तमसः",
    englishContains: "Light of all lights",
  },
  {
    id: "13.26",
    sanskritContains: "यावत्संजायते किंचित्सत्त्वं",
    englishContains: "immobile or mobile",
  },
  {
    id: "13.34",
    sanskritContains: "क्षेत्रक्षेत्रज्ञयोरेवमन्तरं",
    englishContains: "difference between the Field and the Knower of the Field",
  },
];

const MARKUP_RESIDUE_STRICT = /[{}\[\]<>|=]|&#|&nbsp;|'''/;
const MARKUP_RESIDUE_IAST = /[{}\[\]<>=]|&#|&nbsp;|'''/;

export interface ValidationResult {
  verseCount: number;
  chapterCount: number;
  spotChecksPassed: number;
  attributeCount: number;
}

export function validateGitaData(rootDir: string = ROOT): ValidationResult {
  const dataDir = path.join(rootDir, "data");
  const gitaPath = path.join(dataDir, "gita.json");
  const attributesPath = path.join(dataDir, "attributes.json");
  const lockPath = path.join(dataDir, "sources.lock.json");

  if (!fs.existsSync(lockPath)) {
    throw new Error("Missing data/sources.lock.json");
  }
  const lock = JSON.parse(fs.readFileSync(lockPath, "utf8")) as SourcesLock;
  if (
    lock.sanskritWikisource.chapters.length !== 18 ||
    lock.englishBesantWikisource.discourses.length !== 18 ||
    lock.englishBesantWikisource.pages.length !== 264 ||
    !/^[0-9a-f]{64}$/.test(lock.gretilWitness.sha256)
  ) {
    throw new Error("data/sources.lock.json is incomplete or malformed");
  }

  const verses = JSON.parse(fs.readFileSync(gitaPath, "utf8")) as GitaVerse[];
  if (!Array.isArray(verses) || verses.length !== 700) {
    throw new Error(`Expected 700 verses, got ${Array.isArray(verses) ? verses.length : "non-array"}`);
  }

  const seenIds = new Set<string>();
  const byChapter = new Map<number, GitaVerse[]>();
  const byId = new Map<string, GitaVerse>();

  for (const v of verses) {
    if (
      !v.id.trim() ||
      !v.sanskrit.trim() ||
      !v.transliteration_iast.trim() ||
      !v.translation_en.trim() ||
      !v.source.trim()
    ) {
      throw new Error(`Empty field detected in verse ${v.id || "(missing id)"}`);
    }
    if (v.id !== `${v.chapter}.${v.verse}`) {
      throw new Error(`Verse ID "${v.id}" does not match chapter.verse "${v.chapter}.${v.verse}"`);
    }
    if (seenIds.has(v.id)) {
      throw new Error(`Duplicate verse ID: ${v.id}`);
    }
    seenIds.add(v.id);

    for (const field of [v.sanskrit, v.translation_en]) {
      const m = MARKUP_RESIDUE_STRICT.exec(field);
      if (m) {
        throw new Error(`Residual markup "${m[0]}" found in verse ${v.id}`);
      }
    }
    const iastMarkup = MARKUP_RESIDUE_IAST.exec(v.transliteration_iast);
    if (iastMarkup) {
      throw new Error(`Residual markup "${iastMarkup[0]}" found in IAST of verse ${v.id}`);
    }

    const recomputedIast = devanagariToIast(v.sanskrit);
    if (recomputedIast !== v.transliteration_iast) {
      throw new Error(`IAST mismatch for ${v.id}: stored IAST does not match devanagariToIast(sanskrit)`);
    }

    const chList = byChapter.get(v.chapter) ?? [];
    chList.push(v);
    byChapter.set(v.chapter, chList);
    byId.set(v.id, v);
  }

  if (byChapter.size !== 18) {
    throw new Error(`Expected 18 chapters, got ${byChapter.size}`);
  }

  for (let ch = 1; ch <= 18; ch++) {
    const chVerses = byChapter.get(ch) ?? [];
    const expected = EXPECTED_CHAPTER_COUNTS[ch - 1];
    if (chVerses.length !== expected) {
      throw new Error(`Chapter ${ch}: expected ${expected} verses, got ${chVerses.length}`);
    }
    for (let i = 0; i < chVerses.length; i++) {
      if (chVerses[i]?.verse !== i + 1) {
        throw new Error(`Chapter ${ch}: verse sequence broken at index ${i} (got ${chVerses[i]?.verse})`);
      }
    }
  }

  // Mandatory Chapter 13 content spot-check (first, three middle, last)
  for (const check of CHAPTER_13_SPOT_CHECKS) {
    const v = byId.get(check.id);
    if (!v) {
      throw new Error(`Chapter 13 spot-check failed: missing verse ${check.id}`);
    }
    if (!v.sanskrit.includes(check.sanskritContains)) {
      throw new Error(
        `Chapter 13 spot-check failed for ${check.id}: Sanskrit missing "${check.sanskritContains}"`
      );
    }
    if (!v.translation_en.includes(check.englishContains)) {
      throw new Error(
        `Chapter 13 spot-check failed for ${check.id}: English missing "${check.englishContains}"`
      );
    }
    if (check.englishMustNotContain && v.translation_en.includes(check.englishMustNotContain)) {
      throw new Error(
        `Chapter 13 spot-check failed for ${check.id}: English must NOT contain "${check.englishMustNotContain}"`
      );
    }
  }

  // Validate attributes.json references
  const attributes = JSON.parse(fs.readFileSync(attributesPath, "utf8")) as AttributeDefinition[];
  if (!Array.isArray(attributes) || attributes.length !== 10) {
    throw new Error(`Expected 10 attributes in attributes.json, got ${Array.isArray(attributes) ? attributes.length : "non-array"}`);
  }
  const attrKeys = new Set<string>();
  for (const attr of attributes) {
    if (!attr.key.trim() || !attr.title.trim()) {
      throw new Error("Attribute missing key or title");
    }
    if (attrKeys.has(attr.key)) {
      throw new Error(`Duplicate attribute key: ${attr.key}`);
    }
    attrKeys.add(attr.key);
    if (attr.verses.length === 0) {
      throw new Error(`Attribute "${attr.key}" has empty verses array`);
    }
    for (const id of attr.verses) {
      if (!byId.has(id)) {
        throw new Error(`Attribute "${attr.key}" references unknown verse "${id}"`);
      }
    }
  }

  return {
    verseCount: verses.length,
    chapterCount: byChapter.size,
    spotChecksPassed: CHAPTER_13_SPOT_CHECKS.length,
    attributeCount: attributes.length,
  };
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const result = validateGitaData();
  console.log(
    `Validation passed: ${result.chapterCount} chapters, ${result.verseCount} verses, ${result.spotChecksPassed}/5 Ch.13 content spot-checks, ${result.attributeCount} attributes.`
  );
  console.log(`Files checked: ${path.relative(ROOT, GITA_PATH)}, ${path.relative(ROOT, ATTRIBUTES_PATH)}, ${path.relative(ROOT, LOCK_PATH)}`);
}
