import type { AttributeDefinition, GitaVerse } from "./types.ts";

/** Fixed UTC epoch corresponding to local calendar date 2025-01-01. */
export const EPOCH_YEAR = 2025;
export const EPOCH_MONTH = 1;
export const EPOCH_DAY = 1;
export const EPOCH_UTC_MS = Date.UTC(EPOCH_YEAR, EPOCH_MONTH - 1, EPOCH_DAY);
export const MS_PER_DAY = 86_400_000;

/** Fixed PRNG seed for reproducible attribute cycle shuffles. */
export const DAILY_SHUFFLE_SEED = 20250101;

/** Report unlocks at 19:00 (1900 hrs) local time. */
export const REPORT_UNLOCK_HOUR = 19;

export interface LocalDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  dateKey: string;
}

export interface DailyAssignment {
  dateKey: string;
  dayIndex: number;
  attributeIndex: number;
  occurrenceIndex: number;
  attribute: AttributeDefinition;
  verse: GitaVerse;
  order: string | null;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function pad4(n: number): string {
  return String(n).padStart(4, "0");
}

export function formatDateKey(year: number, month: number, day: number): string {
  return `${pad4(year)}-${pad2(month)}-${pad2(day)}`;
}

export function parseDateKey(dateKey: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) {
    throw new Error(`Invalid dateKey format: "${dateKey}" (expected YYYY-MM-DD)`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() + 1 !== month ||
    check.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date: "${dateKey}"`);
  }
  return { year, month, day };
}

/**
 * Extract local calendar date & 24-hour time components.
 * Uses the runtime's local timezone when `timeZone` is omitted,
 * or the specified IANA timezone via Intl.DateTimeFormat with h23.
 */
export function getLocalDateParts(date: Date, timeZone?: string): LocalDateParts {
  if (timeZone === undefined) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours();
    const minute = date.getMinutes();
    return { year, month, day, hour, minute, dateKey: formatDateKey(year, month, day) };
  }

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(date);
  let year = 0;
  let month = 0;
  let day = 0;
  let hour = 0;
  let minute = 0;

  for (const part of parts) {
    if (part.type === "year") year = Number(part.value);
    else if (part.type === "month") month = Number(part.value);
    else if (part.type === "day") day = Number(part.value);
    else if (part.type === "hour") hour = Number(part.value);
    else if (part.type === "minute") minute = Number(part.value);
  }

  if (hour === 24) {
    hour = 0;
  }

  return { year, month, day, hour, minute, dateKey: formatDateKey(year, month, day) };
}

/**
 * DST-proof integer day offset from local calendar date 2025-01-01.
 * Can be negative for dates before 2025-01-01.
 */
export function getDayIndexFromLocalDate(year: number, month: number, day: number): number {
  return Math.round((Date.UTC(year, month - 1, day) - EPOCH_UTC_MS) / MS_PER_DAY);
}

export function getDayIndexFromDateKey(dateKey: string): number {
  const { year, month, day } = parseDateKey(dateKey);
  return getDayIndexFromLocalDate(year, month, day);
}

function positiveMod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** FNV-1a 32-bit hash for deterministic cross-platform seeding. */
function fnv1a32(input: string, seed: number): number {
  let hash = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/** Mulberry32 deterministic PRNG returning values in [0, 1). */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fisherYates(length: number, seedString: string): number[] {
  const arr = Array.from({ length }, (_, idx) => idx);
  const rand = mulberry32(fnv1a32(seedString, DAILY_SHUFFLE_SEED));
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const ai = arr[i];
    const aj = arr[j];
    if (ai !== undefined && aj !== undefined) {
      arr[i] = aj;
      arr[j] = ai;
    }
  }
  return arr;
}

/**
 * Deterministic permutation of [0..length-1] for a given seedKey & cycle.
 * Guarantees:
 * - Zero repeats within any cycle (strict bijection of 0..length-1).
 * - When length > 1, avoids repeating the last item of the previous cycle
 *   as the first item of the current cycle.
 */
export function getCyclePermutation(
  length: number,
  seedKey: string,
  cycle: number
): number[] {
  if (length <= 0) return [];
  if (length === 1) return [0];
  if (length === 2) {
    // With only two elements, avoiding back-to-back boundary repeats across all
    // consecutive cycles uniquely requires keeping the seeded order (a, b, a, b...).
    return fisherYates(2, `${seedKey}:base`);
  }

  const perm = fisherYates(length, `${seedKey}:cycle:${cycle}`);
  const prevCycle = cycle - 1;
  const prevPerm = fisherYates(length, `${seedKey}:cycle:${prevCycle}`);
  const prevLast = prevPerm[length - 1];
  const currFirst = perm[0];

  if (prevLast !== undefined && currFirst !== undefined && currFirst === prevLast) {
    const second = perm[1];
    if (second !== undefined) {
      // Safe for length >= 3 because index 1 is never the last element (length - 1).
      perm[0] = second;
      perm[1] = currFirst;
    }
  }

  return perm;
}

export function getDailyAssignmentForDateKey(
  dateKey: string,
  attributes: readonly AttributeDefinition[],
  versesById: ReadonlyMap<string, GitaVerse>
): DailyAssignment {
  if (attributes.length === 0) {
    throw new Error("attributes list must not be empty");
  }

  const { year, month, day } = parseDateKey(dateKey);
  const dayIndex = getDayIndexFromLocalDate(year, month, day);
  const attrCount = attributes.length;
  const attributeIndex = positiveMod(dayIndex, attrCount);
  const occurrenceIndex = Math.floor(dayIndex / attrCount);

  const attribute = attributes[attributeIndex];
  if (!attribute) {
    throw new Error(`Missing attribute at index ${attributeIndex}`);
  }
  if (attribute.verses.length === 0) {
    throw new Error(`Attribute "${attribute.key}" has no verses`);
  }

  const verseCycle = Math.floor(occurrenceIndex / attribute.verses.length);
  const versePos = positiveMod(occurrenceIndex, attribute.verses.length);
  const versePerm = getCyclePermutation(attribute.verses.length, `${attribute.key}:verses`, verseCycle);
  const verseListIdx = versePerm[versePos];
  const verseId = verseListIdx !== undefined ? attribute.verses[verseListIdx] : undefined;
  if (!verseId) {
    throw new Error(`Could not resolve verse for attribute "${attribute.key}"`);
  }

  const verse = versesById.get(verseId);
  if (!verse) {
    throw new Error(`Verse "${verseId}" referenced by "${attribute.key}" not found in gita.json`);
  }

  let order: string | null = null;
  if (attribute.orders.length > 0) {
    const orderCycle = Math.floor(occurrenceIndex / attribute.orders.length);
    const orderPos = positiveMod(occurrenceIndex, attribute.orders.length);
    const orderPerm = getCyclePermutation(attribute.orders.length, `${attribute.key}:orders`, orderCycle);
    const orderListIdx = orderPerm[orderPos];
    order = orderListIdx !== undefined ? (attribute.orders[orderListIdx] ?? null) : null;
  }

  return {
    dateKey,
    dayIndex,
    attributeIndex,
    occurrenceIndex,
    attribute,
    verse,
    order,
  };
}

/**
 * Deterministic daily assignment from local calendar date.
 * - Attributes rotate 1 -> 10 strictly by local day index.
 * - Verses (and orders, if populated) cycle through a fixed-seed shuffle
 *   with no repeats until the list cycles.
 */
export function getDailyAssignment(
  date: Date,
  attributes: readonly AttributeDefinition[],
  versesById: ReadonlyMap<string, GitaVerse>,
  timeZone?: string
): DailyAssignment {
  const local = getLocalDateParts(date, timeZone);
  return getDailyAssignmentForDateKey(local.dateKey, attributes, versesById);
}

/** Report unlocks at 19:00 (7 PM) local time. */
export function isReportUnlocked(date: Date, timeZone?: string): boolean {
  const { hour } = getLocalDateParts(date, timeZone);
  return hour >= REPORT_UNLOCK_HOUR;
}

/** Whole calendar days a decision has been pending (clamped at 0 for same/future creation dates). */
export function getPendingDays(createdDateKey: string, currentDateKey: string): number {
  const diff = getDayIndexFromDateKey(currentDateKey) - getDayIndexFromDateKey(createdDateKey);
  return Math.max(0, diff);
}
