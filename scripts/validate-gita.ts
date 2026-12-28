import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { devanagariToIast } from "../lib/iast.ts";
import type { AttributeDefinition, ChapterInfo, GitaVerse, SourcesLock, VerseSpeaker } from "../lib/types.ts";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const GITA_PATH = path.join(DATA_DIR, "gita.json");
const ATTRIBUTES_PATH = path.join(DATA_DIR, "attributes.json");
const LOCK_PATH = path.join(DATA_DIR, "sources.lock.json");

const EXPECTED_CHAPTER_COUNTS: readonly number[] = [
  47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78,
];

const VALID_SPEAKERS = new Set<VerseSpeaker>(["Dhritarashtra", "Sanjaya", "Arjuna", "Krishna"]);

export const SPEAKER_SPOT_CHECKS: readonly { id: string; speaker: VerseSpeaker }[] = [
  { id: "1.1", speaker: "Dhritarashtra" },
  { id: "1.2", speaker: "Sanjaya" },
  { id: "1.21", speaker: "Arjuna" },
  { id: "1.24", speaker: "Sanjaya" },
  { id: "1.28", speaker: "Arjuna" },
  { id: "1.47", speaker: "Sanjaya" },
  { id: "2.1", speaker: "Sanjaya" },
  { id: "2.2", speaker: "Krishna" },
  { id: "2.4", speaker: "Arjuna" },
  { id: "2.9", speaker: "Sanjaya" },
  { id: "2.11", speaker: "Krishna" },
  { id: "5.1", speaker: "Arjuna" },
  { id: "5.2", speaker: "Krishna" },
  { id: "11.15", speaker: "Arjuna" },
  { id: "11.32", speaker: "Krishna" },
  { id: "18.73", speaker: "Arjuna" },
  { id: "18.74", speaker: "Sanjaya" },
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
  todayPoolCount: number;
  spotChecksPassed: number;
  attributeCount: number;
  wordForWordCount: number;
}

export function validateGitaData(rootDir: string = ROOT): ValidationResult {
  const dataDir = path.join(rootDir, "data");
  const gitaPath = path.join(dataDir, "gita.json");
  const publicGitaPath = path.join(rootDir, "public", "data", "gita.json");
  const wfwPath = path.join(dataDir, "word-for-word.json");
  const publicWfwPath = path.join(rootDir, "public", "data", "word-for-word.json");
  const rawBdPath = path.join(rootDir, "sources", "raw", "bhagavan-das-1905", "bhagavadgita-word-by-word-1905.pdf");
  const todayPoolPath = path.join(dataDir, "today-pool.json");
  const chaptersPath = path.join(dataDir, "chapters.json");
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
    !/^[0-9a-f]{64}$/.test(lock.gretilWitness.sha256) ||
    !/^[0-9a-f]{64}$/.test(lock.bhagavanDas1905?.sha256 ?? "")
  ) {
    throw new Error("data/sources.lock.json is incomplete or malformed");
  }

  if (fs.existsSync(rawBdPath)) {
    const bdBuf = fs.readFileSync(rawBdPath);
    const bdDigest = crypto.createHash("sha256").update(bdBuf).digest("hex");
    if (bdDigest !== lock.bhagavanDas1905.sha256) {
      throw new Error(`Bhagavan Das 1905 PDF checksum mismatch: expected ${lock.bhagavanDas1905.sha256}, got ${bdDigest}`);
    }
  } else {
    throw new Error("Missing sources/raw/bhagavan-das-1905/bhagavadgita-word-by-word-1905.pdf");
  }

  const gitaRaw = fs.readFileSync(gitaPath);
  const verses = JSON.parse(gitaRaw.toString("utf8")) as GitaVerse[];
  if (!Array.isArray(verses) || verses.length !== 700) {
    throw new Error(`Expected 700 verses, got ${Array.isArray(verses) ? verses.length : "non-array"}`);
  }

  if (!fs.existsSync(publicGitaPath)) {
    throw new Error("Missing public/data/gita.json");
  }
  const publicGitaRaw = fs.readFileSync(publicGitaPath);
  if (Buffer.compare(gitaRaw, publicGitaRaw) !== 0) {
    throw new Error("public/data/gita.json is not byte-identical to data/gita.json");
  }

  if (!fs.existsSync(wfwPath) || !fs.existsSync(publicWfwPath)) {
    throw new Error("Missing data/word-for-word.json or public/data/word-for-word.json");
  }
  const wfwRaw = fs.readFileSync(wfwPath);
  const publicWfwRaw = fs.readFileSync(publicWfwPath);
  if (Buffer.compare(wfwRaw, publicWfwRaw) !== 0) {
    throw new Error("public/data/word-for-word.json is not byte-identical to data/word-for-word.json");
  }
  const wfw = JSON.parse(wfwRaw.toString("utf8")) as Record<string, string>;

  const seenIds = new Set<string>();
  const byChapter = new Map<number, GitaVerse[]>();
  const byId = new Map<string, GitaVerse>();

  for (const v of verses) {
    if (
      !v.id.trim() ||
      !VALID_SPEAKERS.has(v.speaker) ||
      !v.sanskrit.trim() ||
      !v.transliteration_iast.trim() ||
      !v.translation_en.trim() ||
      !v.source.trim()
    ) {
      throw new Error(`Empty or invalid field detected in verse ${v.id || "(missing id)"}`);
    }
    const gloss = wfw[v.id];
    if (
      !gloss ||
      gloss.trim().length < 15 ||
      !/[\u0900-\u097F]/.test(gloss) ||
      !/[A-Za-z]/.test(gloss) ||
      /\[p\.|DISCOURSE|इति\s+श्रीमद्|Thus\s+in\s+the\s+glorious/.test(gloss)
    ) {
      throw new Error(`Missing or invalid word-for-word gloss for ${v.id}`);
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

  // Validate data/chapters.json
  const chapters = JSON.parse(fs.readFileSync(chaptersPath, "utf8")) as ChapterInfo[];
  if (!Array.isArray(chapters) || chapters.length !== 18) {
    throw new Error(`Expected 18 entries in data/chapters.json, got ${Array.isArray(chapters) ? chapters.length : "non-array"}`);
  }
  let chapterSum = 0;
  for (let i = 0; i < 18; i++) {
    const ci = chapters[i];
    if (!ci || ci.chapter !== i + 1) {
      throw new Error(`data/chapters.json broken at index ${i}`);
    }
    if (ci.verseCount !== EXPECTED_CHAPTER_COUNTS[i]) {
      throw new Error(`data/chapters.json verseCount mismatch for chapter ${ci.chapter}`);
    }
    if (!ci.titleSanskrit.trim() || !ci.titleIast.trim() || !ci.titleEn.trim()) {
      throw new Error(`Empty title in data/chapters.json for chapter ${ci.chapter}`);
    }
    chapterSum += ci.verseCount;
  }
  if (chapterSum !== 700) {
    throw new Error(`data/chapters.json total verseCount ${chapterSum} !== 700`);
  }
  const errataPath = path.join(dataDir, "ERRATA.md");
  if (!fs.existsSync(errataPath)) {
    throw new Error("Missing data/ERRATA.md");
  }
  const errataText = fs.readFileSync(errataPath, "utf8");
  for (const token of ["ERRATA-001", "INDESCTRUCTIBLE", "Indestructible"]) {
    if (!errataText.includes(token)) {
      throw new Error(`data/ERRATA.md missing required token "${token}"`);
    }
  }
  if (chapters[7]?.titleEn !== "The Yoga of the Indestructible Supreme Eternal") {
    throw new Error(
      `Chapter 8 titleEn expected "The Yoga of the Indestructible Supreme Eternal", got "${chapters[7]?.titleEn}"`
    );
  }
  for (const ci of chapters) {
    if (ci.titleEn.includes("Indesctructible")) {
      throw new Error(`Unfixed OCR typo "Indesctructible" found in chapter ${ci.chapter} titleEn`);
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
  const expectedPoolIds = new Set<string>();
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
      expectedPoolIds.add(id);
    }
  }

  // Validate data/today-pool.json matches deduplicated union of attributes.json
  const todayPool = JSON.parse(fs.readFileSync(todayPoolPath, "utf8")) as GitaVerse[];
  if (!Array.isArray(todayPool) || todayPool.length !== expectedPoolIds.size) {
    throw new Error(
      `data/today-pool.json expected ${expectedPoolIds.size} verses, got ${Array.isArray(todayPool) ? todayPool.length : "non-array"}`
    );
  }
  const poolSeen = new Set<string>();
  for (const pv of todayPool) {
    if (!expectedPoolIds.has(pv.id) || poolSeen.has(pv.id)) {
      throw new Error(`Unexpected or duplicate verse "${pv.id}" in data/today-pool.json`);
    }
    poolSeen.add(pv.id);
    const full = byId.get(pv.id);
    if (!full || JSON.stringify(pv) !== JSON.stringify(full)) {
      throw new Error(`data/today-pool.json entry "${pv.id}" does not match data/gita.json`);
    }
  }

  // Speaker spot-checks (including Besant-caught 1.21, 1.28, 5.2)
  for (const check of SPEAKER_SPOT_CHECKS) {
    const v = byId.get(check.id);
    if (!v || v.speaker !== check.speaker) {
      throw new Error(
        `Speaker spot-check failed for ${check.id}: expected ${check.speaker}, got ${v?.speaker ?? "missing"}`
      );
    }
  }

  return {
    verseCount: verses.length,
    chapterCount: byChapter.size,
    todayPoolCount: todayPool.length,
    spotChecksPassed: CHAPTER_13_SPOT_CHECKS.length,
    attributeCount: attributes.length,
    wordForWordCount: Object.keys(wfw).length,
  };
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const result = validateGitaData();
  console.log(
    `Validation passed: ${result.chapterCount} chapters, ${result.verseCount} verses, ${result.wordForWordCount} word-for-word glosses, ${result.todayPoolCount} today-pool verses, ${result.spotChecksPassed}/5 Ch.13 content spot-checks, ${SPEAKER_SPOT_CHECKS.length} speaker spot-checks, ${result.attributeCount} attributes.`
  );
  console.log(`Files checked: ${path.relative(ROOT, GITA_PATH)}, public/data/gita.json, data/word-for-word.json, public/data/word-for-word.json, data/today-pool.json, data/chapters.json, ${path.relative(ROOT, ATTRIBUTES_PATH)}, ${path.relative(ROOT, LOCK_PATH)}`);
}
