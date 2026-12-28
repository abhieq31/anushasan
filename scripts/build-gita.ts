import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { devanagariToIast, normalizeIastForComparison } from "../lib/iast.ts";
import { parseBhagavanDasPdf } from "./parse-bhagavan-das.ts";
import type {
  AttributeDefinition,
  ChapterInfo,
  GitaVerse,
  GretilVerse,
  LockedRevision,
  SourcesLock,
  VerseSpeaker,
} from "../lib/types.ts";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const PUBLIC_DATA_DIR = path.join(ROOT, "public", "data");
const RAW_DIR = path.join(ROOT, "sources", "raw");
const RAW_SA_DIR = path.join(RAW_DIR, "sa-wikisource");
const RAW_EN_DIR = path.join(RAW_DIR, "en-besant");
const RAW_GRETIL_PATH = path.join(RAW_DIR, "gretil", "bhagvg_u.htm");
const RAW_BHAGAVAN_DAS_PATH = path.join(RAW_DIR, "bhagavan-das-1905", "bhagavadgita-word-by-word-1905.pdf");
const LOCK_PATH = path.join(DATA_DIR, "sources.lock.json");
const GITA_PATH = path.join(DATA_DIR, "gita.json");
const PUBLIC_GITA_PATH = path.join(PUBLIC_DATA_DIR, "gita.json");
const WFW_PATH = path.join(DATA_DIR, "word-for-word.json");
const PUBLIC_WFW_PATH = path.join(PUBLIC_DATA_DIR, "word-for-word.json");
const TODAY_POOL_PATH = path.join(DATA_DIR, "today-pool.json");
const CHAPTERS_PATH = path.join(DATA_DIR, "chapters.json");
const GRETIL_PATH = path.join(DATA_DIR, "gretil-witness.json");
const AUDIT_PATH = path.join(DATA_DIR, "IAST_GRETIL_AUDIT.md");
const CURATION_PATH = path.join(DATA_DIR, "CURATION.md");
const ATTRIBUTES_PATH = path.join(DATA_DIR, "attributes.json");

const SA_API = "https://sa.wikisource.org/w/api.php";
const EN_API = "https://en.wikisource.org/w/api.php";
const GRETIL_URL = "https://gretil.sub.uni-goettingen.de/gretil/1_sanskr/2_epic/mbh/ext/bhagvg_u.htm";
const BHAGAVAN_DAS_URL = "https://archive.org/download/annie-besant-bhagavadgita-word-by-word/Annie%20Besant%20-%20Bhagavadgita%20word%20by%20word%20-%202.2.pdf";
const USER_AGENT = "AnushasanBuilder/1.0 (https://github.com/abhieq31/anushasan; public-domain text build)";

export const EXPECTED_CHAPTER_COUNTS: readonly number[] = [
  47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78,
];

const SANSKRIT_CHAPTERS: readonly { chapter: number; title: string }[] = [
  { chapter: 1, title: "भगवद्गीता/अर्जुनविषादयोगः" },
  { chapter: 2, title: "भगवद्गीता/साङ्ख्ययोगः" },
  { chapter: 3, title: "भगवद्गीता/कर्मयोगः" },
  { chapter: 4, title: "भगवद्गीता/ज्ञानकर्मसंन्यासयोगः" },
  { chapter: 5, title: "भगवद्गीता/कर्मसंन्यासयोगः" },
  { chapter: 6, title: "भगवद्गीता/आत्मसंयमयोगः" },
  { chapter: 7, title: "भगवद्गीता/ज्ञानविज्ञानयोगः" },
  { chapter: 8, title: "भगवद्गीता/अक्षरब्रह्मयोगः" },
  { chapter: 9, title: "भगवद्गीता/राजविद्याराजगुह्ययोगः" },
  { chapter: 10, title: "भगवद्गीता/विभूतियोगः" },
  { chapter: 11, title: "भगवद्गीता/विश्वरूपदर्शनयोगः" },
  { chapter: 12, title: "भगवद्गीता/भक्तियोगः" },
  { chapter: 13, title: "भगवद्गीता/क्षेत्रक्षेत्रज्ञविभागयोगः" },
  { chapter: 14, title: "भगवद्गीता/गुणत्रयविभागयोगः" },
  { chapter: 15, title: "भगवद्गीता/पुरुषोत्तमयोगः" },
  { chapter: 16, title: "भगवद्गीता/दैवासुरसम्पद्विभागयोगः" },
  { chapter: 17, title: "भगवद्गीता/श्रद्धात्रयविभागयोगः" },
  { chapter: 18, title: "भगवद्गीता/मोक्षसंन्यासयोगः" },
];

const BESANT_DISCOURSES: readonly {
  chapter: number;
  title: string;
  pageStart: number;
  pageEnd: number;
}[] = [
  { chapter: 1, title: "Bhagavad-Gita (Besant 4th)/Discourse 1", pageStart: 11, pageEnd: 27 },
  { chapter: 2, title: "Bhagavad-Gita (Besant 4th)/Discourse 2", pageStart: 28, pageEnd: 55 },
  { chapter: 3, title: "Bhagavad-Gita (Besant 4th)/Discourse 3", pageStart: 56, pageEnd: 70 },
  { chapter: 4, title: "Bhagavad-Gita (Besant 4th)/Discourse 4", pageStart: 71, pageEnd: 85 },
  { chapter: 5, title: "Bhagavad-Gita (Besant 4th)/Discourse 5", pageStart: 86, pageEnd: 96 },
  { chapter: 6, title: "Bhagavad-Gita (Besant 4th)/Discourse 6", pageStart: 97, pageEnd: 112 },
  { chapter: 7, title: "Bhagavad-Gita (Besant 4th)/Discourse 7", pageStart: 113, pageEnd: 123 },
  { chapter: 8, title: "Bhagavad-Gita (Besant 4th)/Discourse 8", pageStart: 124, pageEnd: 135 },
  { chapter: 9, title: "Bhagavad-Gita (Besant 4th)/Discourse 9", pageStart: 136, pageEnd: 147 },
  { chapter: 10, title: "Bhagavad-Gita (Besant 4th)/Discourse 10", pageStart: 148, pageEnd: 162 },
  { chapter: 11, title: "Bhagavad-Gita (Besant 4th)/Discourse 11", pageStart: 163, pageEnd: 187 },
  { chapter: 12, title: "Bhagavad-Gita (Besant 4th)/Discourse 12", pageStart: 188, pageEnd: 195 },
  { chapter: 13, title: "Bhagavad-Gita (Besant 4th)/Discourse 13", pageStart: 196, pageEnd: 208 },
  { chapter: 14, title: "Bhagavad-Gita (Besant 4th)/Discourse 14", pageStart: 209, pageEnd: 218 },
  { chapter: 15, title: "Bhagavad-Gita (Besant 4th)/Discourse 15", pageStart: 219, pageEnd: 227 },
  { chapter: 16, title: "Bhagavad-Gita (Besant 4th)/Discourse 16", pageStart: 228, pageEnd: 236 },
  { chapter: 17, title: "Bhagavad-Gita (Besant 4th)/Discourse 17", pageStart: 237, pageEnd: 247 },
  { chapter: 18, title: "Bhagavad-Gita (Besant 4th)/Discourse 18", pageStart: 248, pageEnd: 274 },
];

const DEV_DIGITS: Readonly<Record<string, string>> = {
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
};

interface MwRevision {
  revid: number;
  timestamp: string;
  sha1: string;
  slots: {
    main: {
      content: string;
    };
  };
}

interface MwPage {
  title: string;
  missing?: boolean;
  revisions?: MwRevision[];
}

interface MwQueryResponse {
  query?: {
    redirects?: { from: string; to: string }[];
    pages?: MwPage[];
  };
}

interface FetchedRevision {
  title: string;
  revid: number;
  timestamp: string;
  mw_sha1: string;
  sha256: string;
  content: string;
}

interface BesantEntry {
  besantNumber: number;
  saRaw: string;
  saNorm: string;
  enText: string;
  pages: number[];
}

interface SanskritVerseRaw {
  chapter: number;
  verse: number;
  text: string;
  norm: string;
}

function sha256(data: string | Uint8Array): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function devDigitsToAscii(s: string): number {
  let out = "";
  for (const ch of s) {
    out += DEV_DIGITS[ch] ?? ch;
  }
  return Number.parseInt(out, 10);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string, attempts = 6): Promise<Uint8Array> {
  let lastError: unknown = null;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
      });
      if (response.status === 429 || response.status >= 500) {
        const retryAfterRaw = response.headers.get("retry-after");
        const retryAfterSec = retryAfterRaw ? Number.parseFloat(retryAfterRaw) : Number.NaN;
        const delayMs = Number.isFinite(retryAfterSec)
          ? Math.max(800, retryAfterSec * 1000)
          : 1000 * Math.pow(2, attempt);
        lastError = new Error(`HTTP ${response.status} for ${url}`);
        await sleep(delayMs);
        continue;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${url}`);
      }
      const buf = new Uint8Array(await response.arrayBuffer());
      return buf;
    } catch (err) {
      lastError = err;
      if (attempt < attempts) {
        await sleep(800 * Math.pow(2, attempt));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function fetchJson<T>(url: string, attempts = 5): Promise<T> {
  let lastError: unknown = null;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const bytes = await fetchWithRetry(url);
    const text = new TextDecoder("utf-8").decode(bytes);
    if (text.trimStart().startsWith("{")) {
      return JSON.parse(text) as T;
    }
    lastError = new Error(`Non-JSON API response (${text.slice(0, 80).replace(/\s+/g, " ")})`);
    await sleep(1500 * attempt);
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function fetchByTitles(
  endpoint: string,
  titles: readonly string[],
  batchSize = 10
): Promise<Map<string, FetchedRevision>> {
  const result = new Map<string, FetchedRevision>();
  for (let i = 0; i < titles.length; i += batchSize) {
    const batch = titles.slice(i, i + batchSize);
    const params = new URLSearchParams({
      action: "query",
      titles: batch.join("|"),
      redirects: "1",
      prop: "revisions",
      rvprop: "ids|timestamp|sha1|content",
      rvslots: "main",
      format: "json",
      formatversion: "2",
    });
    const data = await fetchJson<MwQueryResponse>(`${endpoint}?${params.toString()}`);
    const pages = data.query?.pages ?? [];
    const redirects = new Map<string, string>();
    for (const r of data.query?.redirects ?? []) {
      redirects.set(r.from, r.to);
    }
    const byTitle = new Map<string, MwPage>();
    for (const pg of pages) {
      if (pg.missing) {
        throw new Error(`Missing Wikisource page: ${pg.title}`);
      }
      byTitle.set(pg.title, pg);
    }
    for (const origTitle of batch) {
      const resolvedTitle = redirects.get(origTitle) ?? origTitle;
      const pg = byTitle.get(resolvedTitle);
      const rev = pg?.revisions?.[0];
      if (!pg || !rev) {
        throw new Error(`Missing revision for ${origTitle} (resolved: ${resolvedTitle})`);
      }
      const content = rev.slots.main.content;
      result.set(origTitle, {
        title: pg.title,
        revid: rev.revid,
        timestamp: rev.timestamp,
        mw_sha1: rev.sha1,
        sha256: sha256(content),
        content,
      });
    }
    if (i + batchSize < titles.length) {
      await sleep(180);
    }
  }
  return result;
}

async function fetchByLockedRevisions(
  endpoint: string,
  locked: readonly LockedRevision[],
  batchSize = 15
): Promise<Map<number, FetchedRevision>> {
  const result = new Map<number, FetchedRevision>();
  for (let i = 0; i < locked.length; i += batchSize) {
    const batch = locked.slice(i, i + batchSize);
    const params = new URLSearchParams({
      action: "query",
      revids: batch.map((r) => String(r.revid)).join("|"),
      prop: "revisions",
      rvprop: "ids|timestamp|sha1|content",
      rvslots: "main",
      format: "json",
      formatversion: "2",
    });
    const data = await fetchJson<MwQueryResponse>(`${endpoint}?${params.toString()}`);
    const byRev = new Map<number, { title: string; rev: MwRevision }>();
    for (const pg of data.query?.pages ?? []) {
      for (const rev of pg.revisions ?? []) {
        byRev.set(rev.revid, { title: pg.title, rev });
      }
    }
    for (const expected of batch) {
      const found = byRev.get(expected.revid);
      if (!found) {
        throw new Error(`Locked revision ${expected.revid} (${expected.title}) not returned by ${endpoint}`);
      }
      const content = found.rev.slots.main.content;
      const digest = sha256(content);
      if (digest !== expected.sha256) {
        throw new Error(
          `SHA-256 mismatch for ${expected.title} rev ${expected.revid}: expected ${expected.sha256}, got ${digest}`
        );
      }
      if (found.rev.sha1 !== expected.mw_sha1) {
        throw new Error(
          `MediaWiki SHA-1 mismatch for ${expected.title} rev ${expected.revid}: expected ${expected.mw_sha1}, got ${found.rev.sha1}`
        );
      }
      result.set(expected.revid, {
        title: found.title,
        revid: found.rev.revid,
        timestamp: found.rev.timestamp,
        mw_sha1: found.rev.sha1,
        sha256: digest,
        content,
      });
    }
    if (i + batchSize < locked.length) {
      await sleep(180);
    }
  }
  return result;
}

function toLockedRevision(rev: FetchedRevision): LockedRevision {
  return {
    title: rev.title,
    revid: rev.revid,
    timestamp: rev.timestamp,
    mw_sha1: rev.mw_sha1,
    sha256: rev.sha256,
  };
}

/** Decode common HTML entities found in plain text / wikitext. */
function decodeEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

/** Remove speaker labels and non-metrical glyphs to compare Devanagari verse content. */
function normalizeDevanagariForAlignment(input: string): string {
  let s = input.replace(/\{\{SIC\|[^|]*\|([^}]*)\}\}/g, "$1");
  s = s.replace(/\{\{c\|[^}]*\}\}/g, "");
  s = s.replace(/(धृतराष्ट्र|सञ्जय|संजय|अर्जुन|श्रीभगवान्|श्रीभगवानुवाच)\s*(उवाच)?\s*[।|]?/g, "");
  return s.replace(/[^\u0904-\u0939\u093e-\u094d]/g, "");
}

/** Exact LCS-based similarity ratio in [0, 1]. */
function lcsSimilarity(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0 && n === 0) return 1;
  if (m === 0 || n === 0) return 0;
  if (a === b) return 1;

  // Quick upper-bound check using length difference isn't skipped unless caller filters.
  const prev = new Uint16Array(n + 1);
  const curr = new Uint16Array(n + 1);
  for (let i = 1; i <= m; i++) {
    const ca = a.charCodeAt(i - 1);
    curr[0] = 0;
    for (let j = 1; j <= n; j++) {
      if (ca === b.charCodeAt(j - 1)) {
        curr[j] = (prev[j - 1] ?? 0) + 1;
      } else {
        const up = prev[j] ?? 0;
        const left = curr[j - 1] ?? 0;
        curr[j] = up >= left ? up : left;
      }
    }
    prev.set(curr);
  }
  const lcs = prev[n] ?? 0;
  return (2 * lcs) / (m + n);
}

interface TemplateSpan {
  start: number;
  end: number;
  inner: string;
}

/** Balanced-brace scanner finding top-level occurrences of `{{<prefix>...}}`. */
function findBalancedTemplates(text: string, prefix: string): TemplateSpan[] {
  const out: TemplateSpan[] = [];
  const needle = `{{${prefix}`;
  let idx = 0;
  while (idx < text.length) {
    const pos = text.indexOf(needle, idx);
    if (pos === -1) break;
    let depth = 0;
    let i = pos;
    let foundEnd = -1;
    while (i < text.length - 1) {
      if (text[i] === "{" && text[i + 1] === "{") {
        depth += 1;
        i += 2;
      } else if (text[i] === "}" && text[i + 1] === "}") {
        depth -= 1;
        i += 2;
        if (depth === 0) {
          foundEnd = i;
          break;
        }
      } else {
        i += 1;
      }
    }
    if (foundEnd === -1) {
      throw new Error(`Unbalanced template starting at offset ${pos}: ${text.slice(pos, pos + 60)}`);
    }
    out.push({
      start: pos,
      end: foundEnd,
      inner: text.slice(pos + needle.length, foundEnd - 2),
    });
    idx = foundEnd;
  }
  return out;
}

function removeSpans(text: string, spans: readonly TemplateSpan[]): string {
  let out = text;
  for (let i = spans.length - 1; i >= 0; i--) {
    const sp = spans[i];
    if (sp) {
      out = out.slice(0, sp.start) + " " + out.slice(sp.end);
    }
  }
  return out;
}

function resolveSimpleTemplates(input: string): string {
  let s = input;
  // Iteratively resolve innermost {{...}} until none remain.
  for (let iter = 0; iter < 20; iter++) {
    const next = s.replace(/\{\{([^{}]*)\}\}/g, (_match, body: string) => {
      const parts = body.split("|");
      const name = (parts[0] ?? "").trim();
      if (name === "SIC") {
        return (parts[2] ?? parts[1] ?? "").trim();
      }
      if (name === "c" || name === "center") {
        const positional = parts
          .slice(1)
          .filter((p) => !/^\s*[a-zA-Z0-9_-]+\s*=/.test(p));
        return `${positional.join("|")}\n`;
      }
      if (
        name === "sc" ||
        name === "small-caps" ||
        name === "larger" ||
        name === "xxx-larger" ||
        name === "fine block" ||
        name === "sp" ||
        name === "block center" ||
        name === "larger block"
      ) {
        const positional = parts
          .slice(1)
          .filter((p) => !/^\s*[a-zA-Z0-9_-]+\s*=/.test(p));
        return positional.join("|");
      }
      if (name === "lang") {
        return parts.slice(2).join("|");
      }
      if (
        name === "-" ||
        name === "dhr" ||
        name === "nop" ||
        name === "parabr" ||
        name === "rule" ||
        name === "custom rule" ||
        name === "gap" ||
        name === "block center/s" ||
        name === "block center/e" ||
        name === "larger block/s" ||
        name === "larger block/e"
      ) {
        return " ";
      }
      if (name === "float right") {
        return " ";
      }
      throw new Error(`Unhandled Besant Wikisource template "{{${name}}}"`);
    });
    if (next === s) break;
    s = next;
  }
  return s;
}

function cleanBesantEnglish(segment: string): string {
  let s = segment;
  // Strip Sanskrit lang blocks and inline Sanskrit lines
  s = removeSpans(s, findBalancedTemplates(s, "lang block|sa|"));
  s = removeSpans(s, findBalancedTemplates(s, "lang|sa|"));
  // Strip inline footnotes
  s = s.replace(/<ref[^>]*\/>/g, "");
  s = s.replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "");
  // Strip float-right verse numbers (e.g. (1), (15), 32))
  s = removeSpans(s, findBalancedTemplates(s, "float right|"));
  // Resolve templates iteratively
  s = resolveSimpleTemplates(s);
  // Resolve wiki links [[target|label]] -> label
  s = s.replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, "$1");
  // Strip poem/br HTML tags
  s = s.replace(/<\/?(?:poem|br\s*\/?)>/gi, " ");
  // Decode HTML entities
  s = decodeEntities(s);
  // Remove stray empty braces or leftover Discourse heading lines before speaker
  s = s.replace(/^[A-Z]+ DISCOURSE\.?\s*/gm, "");
  // Collapse whitespace cleanly per line
  const lines = s
    .split(/\r?\n/)
    .map((ln) => ln.replace(/\s+/g, " ").trim())
    .filter((ln) => ln.length > 0);
  // Remove any trailing printed verse number in parens if left outside float right
  if (lines.length > 0) {
    const lastIdx = lines.length - 1;
    const lastLine = lines[lastIdx];
    if (lastLine !== undefined) {
      const stripped = lastLine.replace(/\s*\(\d{1,2}\)\s*$/, "").trim();
      if (stripped.length === 0) {
        lines.pop();
      } else {
        lines[lastIdx] = stripped;
      }
    }
  }
  return lines.join("\n").trim();
}

function parseSanskritChapter(chapter: number, wikitext: string): SanskritVerseRaw[] {
  const expectedCount = EXPECTED_CHAPTER_COUNTS[chapter - 1];
  if (expectedCount === undefined) {
    throw new Error(`No expected count for chapter ${chapter}`);
  }
  const poems = wikitext.match(/<poem[^>]*>[\s\S]*?<\/poem>/g) ?? [];
  const verses: SanskritVerseRaw[] = [];
  const seen = new Set<number>();

  for (const poem of poems) {
    const inner = poem.replace(/^<poem[^>]*>/, "").replace(/<\/poem>$/, "");
    const markerMatch = /॥\s*([०-९0-9]+)\s*[-–.]\s*([०-९0-9]+)\s*॥/.exec(inner);
    if (!markerMatch) continue;
    const markerCh = devDigitsToAscii(markerMatch[1] ?? "");
    const verseNum = devDigitsToAscii(markerMatch[2] ?? "");
    if (markerCh !== chapter) {
      throw new Error(`Chapter marker mismatch in ch ${chapter}: found ${markerCh}.${verseNum}`);
    }
    if (seen.has(verseNum)) {
      throw new Error(`Duplicate Sanskrit verse ${chapter}.${verseNum}`);
    }
    seen.add(verseNum);

    const withoutNum = inner.replace(/॥\s*[०-९0-9]+\s*[-–.]\s*[०-९0-9]+\s*॥/g, "");
    const rawLines = decodeEntities(withoutNum).split(/\r?\n/);
    const cleanLines: string[] = [];

    for (const raw of rawLines) {
      let ln = raw.replace(/'''/g, "").replace(/\s+/g, " ").trim();
      if (!ln) continue;
      if (
        ln === "ॐ" ||
        ln.includes("श्रीपरमात्मने") ||
        /^अथ\s+श्रीमद्भगवद्गीता/.test(ln) ||
        /^(?:अथ\s+)?\S*(?:ोऽध्यायः|अध्यायः)\s*$/.test(ln)
      ) {
        continue;
      }
      // Preserve speaker line cleanly without trailing danda duplication
      if (/^(धृतराष्ट्र|सञ्जय|संजय|अर्जुन|श्रीभगवान्|श्रीभगवानुवाच)\s*(उवाच)?\s*[।|]?\s*$/.test(ln)) {
        ln = ln.replace(/\s*[।|]\s*$/, "").trim();
      }
      cleanLines.push(ln);
    }

    const text = cleanLines.join("\n").trim();
    verses.push({
      chapter,
      verse: verseNum,
      text,
      norm: normalizeDevanagariForAlignment(text),
    });
  }

  verses.sort((a, b) => a.verse - b.verse);
  if (verses.length !== expectedCount) {
    throw new Error(`Sanskrit chapter ${chapter}: expected ${expectedCount} verses, got ${verses.length}`);
  }
  for (let i = 0; i < verses.length; i++) {
    const v = verses[i];
    if (!v || v.verse !== i + 1) {
      throw new Error(`Sanskrit chapter ${chapter}: non-sequential verse at index ${i}`);
    }
  }
  return verses;
}

function parseBesantDiscourse(
  chapter: number,
  pageStart: number,
  pageEnd: number,
  pagesByNum: ReadonlyMap<number, string>
): BesantEntry[] {
  const markedChunks: string[] = [];
  for (let p = pageStart; p <= pageEnd; p++) {
    const raw = pagesByNum.get(p);
    if (raw === undefined) {
      throw new Error(`Missing Besant djvu page ${p} for Discourse ${chapter}`);
    }
    let cleaned = raw.replace(/<noinclude>[\s\S]*?<\/noinclude>/g, "");
    cleaned = cleaned.replace(/<\/?includeonly>/g, "");
    markedChunks.push(`\u0000PG:${p}\u0000${cleaned}`);
  }
  const combined = markedChunks.join(" ");
  const segments = combined.split(/\{\{(?:dhr|rule|custom rule[^}]*)\}\}/);
  const entries: BesantEntry[] = [];
  let lastSeenPage = pageStart;

  for (const seg of segments) {
    const markerNums = Array.from(seg.matchAll(/\u0000PG:(\d+)\u0000/g)).map((m) =>
      Number.parseInt(m[1] ?? "0", 10)
    );
    const pageNums: number[] = [];
    if (markerNums.length === 0) {
      pageNums.push(lastSeenPage);
    } else {
      const segStartsAfterPrev = seg.indexOf("\u0000PG:") > 20;
      if (segStartsAfterPrev && !markerNums.includes(lastSeenPage)) {
        pageNums.push(lastSeenPage);
      }
      for (const pn of markerNums) {
        if (!pageNums.includes(pn)) pageNums.push(pn);
        lastSeenPage = pn;
      }
    }
    const segClean = seg.replace(/\u0000PG:\d+\u0000/g, "");
    const langBlocks = [
      ...findBalancedTemplates(segClean, "lang block|sa|"),
      ...findBalancedTemplates(segClean, "lang|sa|"),
    ].sort((a, b) => a.start - b.start);
    if (langBlocks.length === 0) continue;

    const saJoined = langBlocks.map((b) => b.inner).join("\n");
    if (saJoined.includes("इति श्रीमद्भगवद्गीता") || saJoined.includes("श्रीकृष्णार्पणमस्तु")) {
      continue;
    }
    const numMatch = /॥\s*([०-९]+)\s*॥/.exec(saJoined);
    if (!numMatch) continue;
    const besantNum = devDigitsToAscii(numMatch[1] ?? "");

    let enText = cleanBesantEnglish(segClean);
    if (chapter === 1 && besantNum === 1) {
      const spkIdx = enText.indexOf("Dhritarâshtra said:");
      if (spkIdx > 0) {
        enText = enText.slice(spkIdx).trim();
      }
    }
    if (!enText) {
      continue;
    }

    entries.push({
      besantNumber: besantNum,
      saRaw: saJoined,
      saNorm: normalizeDevanagariForAlignment(saJoined),
      enText,
      pages: pageNums,
    });
  }

  return entries;
}

function parseGretilWitness(
  rawHtml: string,
  saVersesByChapter: ReadonlyMap<number, readonly SanskritVerseRaw[]>
): { gretilVerses: GretilVerse[]; omitted13_1: string } {
  // Extract plain text after the header <hr> section where "1.1" begins
  const plain = decodeEntities(rawHtml.replace(/<[^>]+>/g, "\n"));
  const lines = plain
    .split(/\r?\n/)
    .map((ln) => ln.replace(/\s+/g, " ").trim())
    .filter((ln) => ln.length > 0);

  const byChapter = new Map<number, { gretilNum: number; iast: string }[]>();
  let started = false;
  let buffer: string[] = [];

  for (const ln of lines) {
    if (!started) {
      if (ln.startsWith("dhṛtarāṣṭra uvāca")) {
        started = true;
      } else {
        continue;
      }
    }
    if (ln.startsWith("END OF") || ln.startsWith("=====")) break;

    const endRef = /^(.*?)(\d{1,2})\.(\d{1,2})\.?$/.exec(ln);
    if (endRef) {
      const ch = Number.parseInt(endRef[2] ?? "0", 10);
      const vs = Number.parseInt(endRef[3] ?? "0", 10);
      if (ch >= 1 && ch <= 18 && vs >= 1 && vs <= 78) {
        const prefix = (endRef[1] ?? "").trim();
        if (prefix) buffer.push(prefix);
        const text = buffer
          .join(" ")
          .replace(/\.h\b/g, "ḥ")
          .replace(/\s+/g, " ")
          .trim();
        buffer = [];
        const list = byChapter.get(ch) ?? [];
        list.push({ gretilNum: vs, iast: text });
        byChapter.set(ch, list);
        continue;
      }
    }
    buffer.push(ln);
  }

  const out: GretilVerse[] = [];
  let omitted13_1 = "";

  for (let ch = 1; ch <= 18; ch++) {
    const saList = saVersesByChapter.get(ch) ?? [];
    const gList = byChapter.get(ch) ?? [];
    if (ch === 13) {
      if (gList.length !== 35) {
        throw new Error(`GRETIL chapter 13: expected 35 verses, got ${gList.length}`);
      }
      const used = new Set<number>();
      for (const sa of saList) {
        const saIastNorm = normalizeIastForComparison(devanagariToIast(sa.text), "orthographic");
        let bestIdx = -1;
        let bestSim = -1;
        for (let i = 0; i < gList.length; i++) {
          const g = gList[i];
          if (!g) continue;
          const sim = lcsSimilarity(saIastNorm, normalizeIastForComparison(g.iast, "orthographic"));
          if (sim > bestSim) {
            bestSim = sim;
            bestIdx = i;
          }
        }
        const best = gList[bestIdx];
        if (!best || used.has(bestIdx) || bestSim < 0.75) {
          throw new Error(`GRETIL alignment failed for ${ch}.${sa.verse} (sim=${bestSim.toFixed(3)})`);
        }
        used.add(bestIdx);
        out.push({
          id: `${ch}.${sa.verse}`,
          chapter: ch,
          verse: sa.verse,
          gretil_id: `${ch}.${best.gretilNum}`,
          iast: best.iast,
        });
      }
      const unmatched = gList.filter((_, i) => !used.has(i));
      if (unmatched.length !== 1 || unmatched[0]?.gretilNum !== 1) {
        throw new Error(
          `GRETIL ch 13 expected only 13.1 unmatched, got: ${unmatched.map((u) => u.gretilNum).join(",")}`
        );
      }
      omitted13_1 = unmatched[0].iast;
    } else {
      const expectedCount = EXPECTED_CHAPTER_COUNTS[ch - 1] ?? 0;
      if (gList.length !== expectedCount) {
        throw new Error(`GRETIL chapter ${ch}: expected ${expectedCount} verses, got ${gList.length}`);
      }
      for (let i = 0; i < gList.length; i++) {
        const g = gList[i];
        if (!g) continue;
        const seqNum = i + 1;
        out.push({
          id: `${ch}.${seqNum}`,
          chapter: ch,
          verse: seqNum,
          gretil_id:
            g.gretilNum === seqNum ? `${ch}.${g.gretilNum}` : `${ch}.${g.gretilNum} (misprinted, seq ${seqNum})`,
          iast: g.iast,
        });
      }
    }
  }

  return { gretilVerses: out, omitted13_1 };
}

function buildIastAuditReport(verses: readonly GitaVerse[], gretilVerses: readonly GretilVerse[]): string {
  const gretilMap = new Map<string, GretilVerse>();
  for (const g of gretilVerses) gretilMap.set(g.id, g);

  let strictMatches = 0;
  let orthoMatches = 0;
  const orthoMismatches: {
    id: string;
    gretilId: string;
    ours: string;
    gretil: string;
    oursNorm: string;
    gretilNorm: string;
    sim: number;
  }[] = [];
  const strictOnlyDiffs: {
    id: string;
    oursNorm: string;
    gretilNorm: string;
  }[] = [];

  for (const v of verses) {
    const g = gretilMap.get(v.id);
    if (!g) throw new Error(`Missing GRETIL witness for ${v.id}`);
    // Strip speaker header from our verse text for line-level lexical match against GRETIL (which keeps speaker inline).
    const ourStrict = normalizeIastForComparison(v.transliteration_iast, "strict");
    const gretilStrict = normalizeIastForComparison(g.iast, "strict");
    const ourOrtho = normalizeIastForComparison(v.transliteration_iast, "orthographic");
    const gretilOrtho = normalizeIastForComparison(g.iast, "orthographic");

    if (ourStrict === gretilStrict) {
      strictMatches += 1;
      orthoMatches += 1;
    } else if (ourOrtho === gretilOrtho) {
      orthoMatches += 1;
      strictOnlyDiffs.push({ id: v.id, oursNorm: ourStrict, gretilNorm: gretilStrict });
    } else {
      orthoMismatches.push({
        id: v.id,
        gretilId: g.gretil_id,
        ours: v.transliteration_iast.replace(/\n/g, " / "),
        gretil: g.iast,
        oursNorm: ourOrtho,
        gretilNorm: gretilOrtho,
        sim: lcsSimilarity(ourOrtho, gretilOrtho),
      });
    }
  }

  const strictPct = ((strictMatches / verses.length) * 100).toFixed(2);
  const orthoPct = ((orthoMatches / verses.length) * 100).toFixed(2);

  const lines: string[] = [
    "# IAST Transliterator Audit vs GRETIL (`bhagvg_u.htm`)",
    "",
    "Generated deterministically by `scripts/build-gita.ts`. No mismatches are hidden.",
    "",
    "## Summary",
    "",
    `| Metric | Matches | Total | Percentage |`,
    `|---|---:|---:|---:|`,
    `| Strict match (all diacritics, punctuation/whitespace stripped) | ${strictMatches} | ${verses.length} | ${strictPct}% |`,
    `| Orthographic match (folding sandhi anusvāra/homorganic nasal spelling) | ${orthoMatches} | ${verses.length} | ${orthoPct}% |`,
    `| Strict-only differences (anusvāra / homorganic nasal / candrabindu spelling) | ${strictOnlyDiffs.length} | ${verses.length} | ${((strictOnlyDiffs.length / verses.length) * 100).toFixed(2)}% |`,
    `| Substantive textual / transliteration differences | ${orthoMismatches.length} | ${verses.length} | ${((orthoMismatches.length / verses.length) * 100).toFixed(2)}% |`,
    "",
    "Note: GRETIL uses a slightly different Sanskrit recension/spelling in places (e.g. speaker headers omitted or kept inline, `saṃjaya` vs `sañjaya`, sandhi variants, or `sa.wikisource.org` readings). Every single difference is listed below.",
    "",
    `## Substantive Differences (${orthoMismatches.length})`,
    "",
  ];

  if (orthoMismatches.length === 0) {
    lines.push("None.");
  } else {
    for (const m of orthoMismatches) {
      lines.push(`### ${m.id} (GRETIL ${m.gretilId}, sim=${m.sim.toFixed(4)})`);
      lines.push(`- **Ours:** \`${m.ours}\``);
      lines.push(`- **GRETIL:** \`${m.gretil}\``);
      lines.push(`- **Ours (ortho):** \`${m.oursNorm}\``);
      lines.push(`- **GRETIL (ortho):** \`${m.gretilNorm}\``);
      lines.push("");
    }
  }

  lines.push(`## Strict-Only Nasal / Candrabindu Spelling Differences (${strictOnlyDiffs.length})`);
  lines.push("");
  if (strictOnlyDiffs.length === 0) {
    lines.push("None.");
  } else {
    lines.push("| Verse | Ours (strict) | GRETIL (strict) |");
    lines.push("|---|---|---|");
    for (const d of strictOnlyDiffs) {
      lines.push(`| ${d.id} | \`${d.oursNorm}\` | \`${d.gretilNorm}\` |`);
    }
  }
  lines.push("");

  return lines.join("\n");
}

const CHAPTER_TITLE_ERRATA: Readonly<
  Record<number, { readonly expectedRawSubstring: string; readonly replacement: string; readonly errataId: string }>
> = {
  8: {
    expectedRawSubstring: "Indesctructible",
    replacement: "Indestructible",
    errataId: "ERRATA-001",
  },
};

function extractBesantChapterTitle(
  chapter: number,
  pageEnd: number,
  pageTextByNum: ReadonlyMap<number, string>
): string {
  const raw = pageTextByNum.get(pageEnd) ?? "";
  const idx = raw.indexOf("entitled");
  if (idx === -1) {
    throw new Error(`Could not find Besant colophon title on DjVu p.${pageEnd} for Discourse ${chapter}`);
  }
  const tail = raw.slice(idx);
  const cMatch = /\{\{c\|([^}]+)\}\}/.exec(tail);
  if (!cMatch || !cMatch[1]) {
    throw new Error(`Could not parse {{c|...}} title after colophon on p.${pageEnd} for Discourse ${chapter}`);
  }
  const upper = cMatch[1].replace(/\.$/, "").replace(/\s+/g, " ").trim();
  const minor = new Set(["OF", "BY", "THE", "AND", "FROM", "BETWEEN", "TO", "IN"]);
  let titled = upper
    .split(" ")
    .map((word, i) => {
      if (i > 0 && minor.has(word)) {
        return word.toLowerCase();
      }
      return word
        .split("-")
        .map((part) => (part.length > 0 ? part[0] + part.slice(1).toLowerCase() : part))
        .join("-");
    })
    .join(" ");

  const erratum = CHAPTER_TITLE_ERRATA[chapter];
  if (erratum !== undefined) {
    if (!titled.includes(erratum.expectedRawSubstring)) {
      throw new Error(
        `Errata ${erratum.errataId} mismatch on chapter ${chapter}: expected "${erratum.expectedRawSubstring}" in "${titled}"`
      );
    }
    titled = titled.replace(erratum.expectedRawSubstring, erratum.replacement);
  }
  return titled;
}

function saSnapshotPath(chapter: number): string {
  return path.join(RAW_SA_DIR, `ch-${String(chapter).padStart(2, "0")}.wikitext`);
}

function enDiscourseSnapshotPath(chapter: number): string {
  return path.join(RAW_EN_DIR, `discourse-${String(chapter).padStart(2, "0")}.wikitext`);
}

function enPageSnapshotPath(page: number): string {
  return path.join(RAW_EN_DIR, `page-${String(page).padStart(3, "0")}.wikitext`);
}

function readAndVerifySnapshot(filePath: string, expectedSha256: string, label: string): string {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing raw snapshot for ${label}: ${path.relative(ROOT, filePath)}`);
  }
  const content = fs.readFileSync(filePath, "utf8");
  const digest = sha256(content);
  if (digest !== expectedSha256) {
    throw new Error(`Snapshot SHA-256 mismatch for ${label}: expected ${expectedSha256}, got ${digest}`);
  }
  return content;
}

function buildCurationMarkdown(
  attributes: readonly AttributeDefinition[],
  versesById: ReadonlyMap<string, GitaVerse>
): string {
  const usage = new Map<string, string[]>();
  for (const attr of attributes) {
    for (const id of attr.verses) {
      const list = usage.get(id) ?? [];
      list.push(attr.title);
      usage.set(id, list);
    }
  }

  const lines: string[] = [
    "# Curation Sheet (`data/attributes.json`)",
    "",
    "Generated deterministically by `scripts/build-gita.ts` from `data/attributes.json` and `data/gita.json`.",
    "All `one_line` descriptions and `orders` lists are intentionally EMPTY for you to write.",
    "Seed verses are reproduced verbatim from Annie Wood Besant (4th ed., 1922, public domain) for you to verify and edit.",
    "",
  ];

  attributes.forEach((attr, idx) => {
    const num = idx + 1;
    lines.push(`## ${num}. ${attr.title} (\`${attr.key}\`)`);
    lines.push("");
    lines.push(`- **one_line:** ${attr.one_line ? attr.one_line : "TODO (empty — write in `data/attributes.json`)"}`);
    lines.push(`- **orders:** ${attr.orders.length > 0 ? `${attr.orders.length} entries` : "TODO (empty — add daily small actions in `data/attributes.json`)"}`);
    lines.push("");

    const flags: string[] = [];
    if (attr.verses.length === 1) {
      flags.push(`Single-verse pool (${attr.verses[0]}) — repeats every 10 days until you add more verses.`);
    }
    for (const id of attr.verses) {
      const sharedWith = (usage.get(id) ?? []).filter((t) => t !== attr.title);
      if (sharedWith.length > 0) {
        flags.push(`Verse \`${id}\` is also seeded under: ${sharedWith.join(", ")}.`);
      }
      if (attr.key === "self_confession" && id === "2.62") {
        flags.push(
          "Verses `2.62` and `2.63` trace the downward chain from brooding/desire to ruin (self-examination of failure), rather than explicitly naming confession."
        );
      }
    }

    if (flags.length > 0) {
      lines.push("**Review flags (kept unchanged — your call):**");
      for (const f of flags) {
        lines.push(`- ${f}`);
      }
      lines.push("");
    }

    lines.push("### Seed Verses");
    lines.push("");
    for (const id of attr.verses) {
      const v = versesById.get(id);
      if (!v) throw new Error(`Missing seed verse ${id} in gita.json`);
      const singleLineEn = v.translation_en.replace(/\n/g, " ");
      lines.push(`- **${v.id}** — ${singleLineEn}`);
    }
    lines.push("");
  });

  return lines.join("\n");
}

async function main(): Promise<void> {
  const writeLock = process.argv.includes("--write-lock");
  const writeSnapshots = process.argv.includes("--write-snapshots");
  const online = process.argv.includes("--online") || writeLock || writeSnapshots;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_DATA_DIR, { recursive: true });

  let saRevsByChapter = new Map<number, FetchedRevision>();
  let enDiscourseRevsByChapter = new Map<number, FetchedRevision>();
  let enPagesByNum = new Map<number, FetchedRevision>();
  let gretilBytes: Uint8Array;
  let lock: SourcesLock;

  if (writeLock) {
    console.log("Bootstrapping data/sources.lock.json from Wikisource + GRETIL...");
    const saMap = await fetchByTitles(
      SA_API,
      SANSKRIT_CHAPTERS.map((c) => c.title),
      4
    );
    const lockedSaChapters: SourcesLock["sanskritWikisource"]["chapters"] = [];
    for (const chInfo of SANSKRIT_CHAPTERS) {
      const rev = saMap.get(chInfo.title);
      if (!rev) throw new Error(`Missing fetched Sanskrit chapter ${chInfo.chapter}`);
      saRevsByChapter.set(chInfo.chapter, rev);
      lockedSaChapters.push({ chapter: chInfo.chapter, ...toLockedRevision(rev) });
    }

    const enDiscMap = await fetchByTitles(
      EN_API,
      BESANT_DISCOURSES.map((d) => d.title),
      18
    );
    const lockedDiscourses: SourcesLock["englishBesantWikisource"]["discourses"] = [];
    for (const dInfo of BESANT_DISCOURSES) {
      const rev = enDiscMap.get(dInfo.title);
      if (!rev) throw new Error(`Missing fetched Besant discourse ${dInfo.chapter}`);
      enDiscourseRevsByChapter.set(dInfo.chapter, rev);
      lockedDiscourses.push({
        chapter: dInfo.chapter,
        pageStart: dInfo.pageStart,
        pageEnd: dInfo.pageEnd,
        ...toLockedRevision(rev),
      });
    }

    const pageTitles: string[] = [];
    for (let p = 11; p <= 274; p++) {
      pageTitles.push(`Page:Bhagavad Gita - Annie Besant 4th edition.djvu/${p}`);
    }
    const enPageMap = await fetchByTitles(EN_API, pageTitles, 45);
    const lockedPages: SourcesLock["englishBesantWikisource"]["pages"] = [];
    for (let p = 11; p <= 274; p++) {
      const title = `Page:Bhagavad Gita - Annie Besant 4th edition.djvu/${p}`;
      const rev = enPageMap.get(title);
      if (!rev) throw new Error(`Missing fetched Besant page ${p}`);
      enPagesByNum.set(p, rev);
      lockedPages.push({ page: p, ...toLockedRevision(rev) });
    }

    gretilBytes = await fetchWithRetry(GRETIL_URL);
    lock = {
      schemaVersion: 1,
      generatedBy: "scripts/build-gita.ts --write-lock",
      sanskritWikisource: {
        endpoint: SA_API,
        license: "Ancient text public domain; Wikisource transcription CC BY-SA 4.0",
        chapters: lockedSaChapters,
      },
      englishBesantWikisource: {
        endpoint: EN_API,
        license: "Public domain worldwide (1895 / 4th ed. 1922; Annie Wood Besant, d. 1933); Wikisource transcription CC BY-SA 4.0",
        edition: "Bhagavad-Gita (Besant 4th edition, 1922) — Page:Bhagavad Gita - Annie Besant 4th edition.djvu/11..274",
        discourses: lockedDiscourses,
        pages: lockedPages,
      },
      gretilWitness: {
        url: GRETIL_URL,
        sha256: sha256(gretilBytes),
        bytes: gretilBytes.byteLength,
        note: "Reference IAST verification witness only (not bundled into app runtime).",
      },
      bhagavanDas1905: (() => {
        const bdLockBytes = fs.readFileSync(RAW_BHAGAVAN_DAS_PATH);
        return {
          url: BHAGAVAN_DAS_URL,
          license: "http://creativecommons.org/publicdomain/mark/1.0/",
          bytes: bdLockBytes.byteLength,
          sha1: crypto.createHash("sha1").update(bdLockBytes).digest("hex"),
          sha256: sha256(bdLockBytes),
          edition: "Annie Besant & Bhagavan Das (1905), The Bhagavad-gita with word-for-word translation (2.2.pdf)",
        };
      })(),
    };
    fs.writeFileSync(LOCK_PATH, `${JSON.stringify(lock, null, 2)}\n`, "utf8");
    console.log(`Wrote ${LOCK_PATH} (18 sa chapters, 18 en discourses, 264 djvu pages, 1 GRETIL witness).`);
  } else {
    if (!fs.existsSync(LOCK_PATH)) {
      throw new Error(`Missing ${LOCK_PATH}. Sources must be pinned before running build-gita.ts.`);
    }
    lock = JSON.parse(fs.readFileSync(LOCK_PATH, "utf8")) as SourcesLock;

    if (online) {
      console.log("Fetching pinned revisions upstream and verifying SHA-256 against data/sources.lock.json...");
      const saFetched = await fetchByLockedRevisions(
        lock.sanskritWikisource.endpoint,
        lock.sanskritWikisource.chapters,
        4
      );
      for (const ch of lock.sanskritWikisource.chapters) {
        const rev = saFetched.get(ch.revid);
        if (!rev) throw new Error(`Missing locked Sanskrit rev ${ch.revid}`);
        saRevsByChapter.set(ch.chapter, rev);
      }

      const discFetched = await fetchByLockedRevisions(
        lock.englishBesantWikisource.endpoint,
        lock.englishBesantWikisource.discourses,
        18
      );
      for (const d of lock.englishBesantWikisource.discourses) {
        const rev = discFetched.get(d.revid);
        if (!rev) throw new Error(`Missing locked Besant discourse rev ${d.revid}`);
        enDiscourseRevsByChapter.set(d.chapter, rev);
      }

      const pageFetched = await fetchByLockedRevisions(
        lock.englishBesantWikisource.endpoint,
        lock.englishBesantWikisource.pages,
        45
      );
      for (const p of lock.englishBesantWikisource.pages) {
        const rev = pageFetched.get(p.revid);
        if (!rev) throw new Error(`Missing locked Besant page rev ${p.revid}`);
        enPagesByNum.set(p.page, rev);
      }

      gretilBytes = await fetchWithRetry(lock.gretilWitness.url);
      const gretilDigest = sha256(gretilBytes);
      if (gretilDigest !== lock.gretilWitness.sha256) {
        throw new Error(
          `SHA-256 mismatch for GRETIL witness: expected ${lock.gretilWitness.sha256}, got ${gretilDigest}`
        );
      }
      console.log("All 301 upstream source digests verified against data/sources.lock.json.");
    } else {
      console.log("Reading 301 offline raw snapshots from sources/raw/ and verifying SHA-256...");
      for (const ch of lock.sanskritWikisource.chapters) {
        const content = readAndVerifySnapshot(saSnapshotPath(ch.chapter), ch.sha256, `sa ch.${ch.chapter}`);
        saRevsByChapter.set(ch.chapter, { ...ch, content });
      }
      for (const d of lock.englishBesantWikisource.discourses) {
        const content = readAndVerifySnapshot(
          enDiscourseSnapshotPath(d.chapter),
          d.sha256,
          `en discourse ${d.chapter}`
        );
        enDiscourseRevsByChapter.set(d.chapter, { ...d, content });
      }
      for (const p of lock.englishBesantWikisource.pages) {
        const content = readAndVerifySnapshot(enPageSnapshotPath(p.page), p.sha256, `en djvu p.${p.page}`);
        enPagesByNum.set(p.page, { ...p, content });
      }
      if (!fs.existsSync(RAW_GRETIL_PATH)) {
        throw new Error(`Missing raw GRETIL snapshot: ${path.relative(ROOT, RAW_GRETIL_PATH)}`);
      }
      gretilBytes = new Uint8Array(fs.readFileSync(RAW_GRETIL_PATH));
      const gretilDigest = sha256(gretilBytes);
      if (gretilDigest !== lock.gretilWitness.sha256) {
        throw new Error(
          `Snapshot SHA-256 mismatch for GRETIL witness: expected ${lock.gretilWitness.sha256}, got ${gretilDigest}`
        );
      }
      console.log("All 301 offline snapshot digests verified against data/sources.lock.json.");
    }
  }

  if (!fs.existsSync(RAW_BHAGAVAN_DAS_PATH)) {
    throw new Error(`Missing Bhagavan Das 1905 PDF snapshot: ${path.relative(ROOT, RAW_BHAGAVAN_DAS_PATH)}`);
  }
  const bdBytes = fs.readFileSync(RAW_BHAGAVAN_DAS_PATH);
  const bdSha256 = sha256(bdBytes);
  const bdSha1 = crypto.createHash("sha1").update(bdBytes).digest("hex");
  if (bdSha256 !== lock.bhagavanDas1905.sha256 || bdSha1 !== lock.bhagavanDas1905.sha1) {
    throw new Error(
      `Snapshot checksum mismatch for Bhagavan Das 1905 PDF: expected sha256=${lock.bhagavanDas1905.sha256}, got ${bdSha256}`
    );
  }
  console.log("Bhagavan Das 1905 word-for-word PDF verified against data/sources.lock.json.");

  if (writeSnapshots) {
    fs.mkdirSync(RAW_SA_DIR, { recursive: true });
    fs.mkdirSync(RAW_EN_DIR, { recursive: true });
    fs.mkdirSync(path.dirname(RAW_GRETIL_PATH), { recursive: true });
    for (const [ch, rev] of saRevsByChapter.entries()) {
      fs.writeFileSync(saSnapshotPath(ch), rev.content, "utf8");
    }
    for (const [ch, rev] of enDiscourseRevsByChapter.entries()) {
      fs.writeFileSync(enDiscourseSnapshotPath(ch), rev.content, "utf8");
    }
    for (const [p, rev] of enPagesByNum.entries()) {
      fs.writeFileSync(enPageSnapshotPath(p), rev.content, "utf8");
    }
    fs.writeFileSync(RAW_GRETIL_PATH, gretilBytes);
    console.log("Wrote 301 verified raw snapshots into sources/raw/.");
  }

  const pageTextByNum = new Map<number, string>();
  for (const [pNum, rev] of enPagesByNum.entries()) {
    pageTextByNum.set(pNum, rev.content);
  }

  const saVersesByChapter = new Map<number, SanskritVerseRaw[]>();
  const finalVerses: GitaVerse[] = [];
  const chaptersInfo: ChapterInfo[] = [];
  const anomalies: string[] = [];
  let minSimilarity = 1;
  let minSimRef = "";

  function detectExplicitSpeaker(sanskrit: string, english: string): VerseSpeaker | null {
    const firstSaLine = sanskrit.split(/\r?\n/)[0] ?? "";
    if (/धृतराष्ट्र\s*उवाच/.test(firstSaLine) || /^Dhritarâshtra said:/m.test(english)) {
      return "Dhritarashtra";
    }
    if (/(?:सञ्जय|संजय)\s*उवाच/.test(firstSaLine) || /^Sanjaya said:/m.test(english)) {
      return "Sanjaya";
    }
    if (/अर्जुन\s*उवाच/.test(firstSaLine) || /^Arjuna said:/m.test(english)) {
      return "Arjuna";
    }
    if (/श्रीभगवान्?\s*उवाच/.test(firstSaLine) || /^The Blessed Lord said:/m.test(english)) {
      return "Krishna";
    }
    return null;
  }

  let currentSpeaker: VerseSpeaker | null = null;

  for (const dInfo of lock.englishBesantWikisource.discourses) {
    const ch = dInfo.chapter;
    const saRev = saRevsByChapter.get(ch);
    const enDiscRev = enDiscourseRevsByChapter.get(ch);
    if (!saRev || !enDiscRev) throw new Error(`Missing revisions for chapter ${ch}`);

    const saVerses = parseSanskritChapter(ch, saRev.content);
    saVersesByChapter.set(ch, saVerses);
    const besantEntries = parseBesantDiscourse(ch, dInfo.pageStart, dInfo.pageEnd, pageTextByNum);

    const saTitleParts = saRev.title.split("/");
    const titleSanskrit = (saTitleParts[1] ?? saRev.title).trim();
    const titleEn = extractBesantChapterTitle(ch, dInfo.pageEnd, pageTextByNum);
    chaptersInfo.push({
      chapter: ch,
      verseCount: saVerses.length,
      titleSanskrit,
      titleIast: devanagariToIast(titleSanskrit),
      titleEn,
    });

    const expectedBesantCount = ch === 13 ? 35 : (EXPECTED_CHAPTER_COUNTS[ch - 1] ?? 0);
    if (besantEntries.length !== expectedBesantCount) {
      throw new Error(
        `Besant Discourse ${ch}: expected ${expectedBesantCount} entries, got ${besantEntries.length}`
      );
    }

    const usedIndices = new Set<number>();
    for (const sa of saVerses) {
      let bestIdx = -1;
      let bestSim = -1;
      for (let i = 0; i < besantEntries.length; i++) {
        const be = besantEntries[i];
        if (!be) continue;
        const sim = lcsSimilarity(sa.norm, be.saNorm);
        if (sim > bestSim) {
          bestSim = sim;
          bestIdx = i;
        }
      }
      const matched = besantEntries[bestIdx];
      if (!matched) {
        throw new Error(`No Besant match found for ${ch}.${sa.verse}`);
      }
      if (usedIndices.has(bestIdx)) {
        throw new Error(
          `Non-injective alignment in ch ${ch}: ${ch}.${sa.verse} collided on Besant (${matched.besantNumber})`
        );
      }
      if (bestSim < 0.85) {
        throw new Error(
          `Low Devanagari similarity for ${ch}.${sa.verse} -> Besant (${matched.besantNumber}): ${bestSim.toFixed(4)}`
        );
      }
      usedIndices.add(bestIdx);
      if (bestSim < minSimilarity) {
        minSimilarity = bestSim;
        minSimRef = `${ch}.${sa.verse} (Besant ${matched.besantNumber})`;
      }
      if (ch !== 13 && matched.besantNumber !== sa.verse) {
        anomalies.push(`${ch}.${sa.verse} -> Besant (${matched.besantNumber}) [sim=${bestSim.toFixed(4)}]`);
      }

      const explicitSpeaker = detectExplicitSpeaker(sa.text, matched.enText);
      if (explicitSpeaker !== null) {
        currentSpeaker = explicitSpeaker;
      }
      if (currentSpeaker === null) {
        throw new Error(`No speaker determined for ${ch}.${sa.verse}`);
      }

      const pageTag =
        matched.pages.length > 0
          ? `djvu p.${matched.pages.join(",")}`
          : `djvu p.${dInfo.pageStart}-${dInfo.pageEnd}`;
      const rekeyNote =
        matched.besantNumber !== sa.verse ? `, Besant (${matched.besantNumber})` : "";
      finalVerses.push({
        id: `${ch}.${sa.verse}`,
        chapter: ch,
        verse: sa.verse,
        speaker: currentSpeaker,
        sanskrit: sa.text,
        transliteration_iast: devanagariToIast(sa.text),
        translation_en: matched.enText,
        source: `sa.wikisource.org rev ${saRev.revid}; en.wikisource.org Besant 4th (1922) rev ${enDiscRev.revid} [${pageTag}${rekeyNote}]`,
      });
    }

    if (ch === 13) {
      const unmatched = besantEntries.filter((_, i) => !usedIndices.has(i));
      if (unmatched.length !== 1 || unmatched[0]?.besantNumber !== 1) {
        throw new Error(
          `Chapter 13 expected exactly Besant (1) unmatched, got: ${unmatched.map((u) => u.besantNumber).join(",")}`
        );
      }
      const omitted = unmatched[0];
      let maxOmittedSim = 0;
      for (const sa of saVerses) {
        const sim = lcsSimilarity(sa.norm, omitted.saNorm);
        if (sim > maxOmittedSim) maxOmittedSim = sim;
      }
      if (maxOmittedSim >= 0.55) {
        throw new Error(
          `Chapter 13 omitted variant (1) unexpectedly matched a Sankara verse (max sim=${maxOmittedSim.toFixed(4)})`
        );
      }
      console.log(
        `Chapter 13 verified: Besant (1) omitted (max sim=${maxOmittedSim.toFixed(4)}); Besant (2)..(35) aligned 1:1 by content.`
      );
    }
  }

  if (finalVerses.length !== 700) {
    throw new Error(`Expected 700 final verses, got ${finalVerses.length}`);
  }

  const wordForWord = parseBhagavanDasPdf(
    RAW_BHAGAVAN_DAS_PATH,
    finalVerses.map((v) => v.id)
  );
  const gretilHtml = new TextDecoder("utf-8").decode(gretilBytes);
  const { gretilVerses } = parseGretilWitness(gretilHtml, saVersesByChapter);
  const versesById = new Map<string, GitaVerse>(finalVerses.map((v) => [v.id, v]));
  const attributes = JSON.parse(fs.readFileSync(ATTRIBUTES_PATH, "utf8")) as AttributeDefinition[];

  // Build data/today-pool.json containing only the deduplicated verses referenced by attributes.json.
  const poolIdSet = new Set<string>();
  for (const attr of attributes) {
    for (const id of attr.verses) {
      poolIdSet.add(id);
    }
  }
  const todayPool = finalVerses.filter((v) => poolIdSet.has(v.id));

  const gitaSerialized = `${JSON.stringify(finalVerses, null, 2)}\n`;
  const wfwSerialized = `${JSON.stringify(wordForWord, null, 2)}\n`;
  fs.writeFileSync(GITA_PATH, gitaSerialized, "utf8");
  fs.writeFileSync(PUBLIC_GITA_PATH, gitaSerialized, "utf8");
  fs.writeFileSync(WFW_PATH, wfwSerialized, "utf8");
  fs.writeFileSync(PUBLIC_WFW_PATH, wfwSerialized, "utf8");
  fs.writeFileSync(TODAY_POOL_PATH, `${JSON.stringify(todayPool, null, 2)}\n`, "utf8");
  fs.writeFileSync(CHAPTERS_PATH, `${JSON.stringify(chaptersInfo, null, 2)}\n`, "utf8");
  fs.writeFileSync(GRETIL_PATH, `${JSON.stringify(gretilVerses, null, 2)}\n`, "utf8");
  fs.writeFileSync(AUDIT_PATH, buildIastAuditReport(finalVerses, gretilVerses), "utf8");
  fs.writeFileSync(CURATION_PATH, buildCurationMarkdown(attributes, versesById), "utf8");

  console.log(`Built ${finalVerses.length} verses -> data/gita.json & public/data/gita.json`);
  console.log(`Built ${Object.keys(wordForWord).length} word-for-word glosses -> data/word-for-word.json & public/data/word-for-word.json`);
  console.log(`Built ${todayPool.length} pooled verses -> data/today-pool.json`);
  console.log(`Built ${chaptersInfo.length} chapters -> data/chapters.json`);
  console.log(`Lowest content-alignment similarity across all 700 verses: ${minSimilarity.toFixed(4)} at ${minSimRef}`);
  if (anomalies.length > 0) {
    console.log(`Non-13 Devanagari re-keys: ${anomalies.join("; ")}`);
  }
}

main().catch((err: unknown) => {
  console.error("build-gita failed:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
