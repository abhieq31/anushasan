import gitaJson from "../data/gita.json";
import concernsJson from "../data/sandesh-concerns.json";
import wfwJson from "../data/word-for-word.json";
import { TODAY_POOL_BY_ID } from "./gita-catalog.ts";
import type { SandeshConcern } from "./sandesh.ts";
import type { GitaVerse } from "./types.ts";

const ALL_VERSES: readonly GitaVerse[] = gitaJson as readonly GitaVerse[];
const WFW_MAP: Record<string, string> = wfwJson as Record<string, string>;
const CONCERNS: readonly SandeshConcern[] = concernsJson as readonly SandeshConcern[];
const BY_ID = new Map<string, GitaVerse>(ALL_VERSES.map((v) => [v.id, v]));
const BY_CHAPTER = new Map<number, readonly GitaVerse[]>();

for (let ch = 1; ch <= 18; ch++) {
  BY_CHAPTER.set(
    ch,
    ALL_VERSES.filter((v) => v.chapter === ch)
  );
}

export function getBundledVerseSync(id: string): GitaVerse | undefined {
  return TODAY_POOL_BY_ID.get(id) ?? BY_ID.get(id);
}

export async function loadAllVerses(): Promise<readonly GitaVerse[]> {
  return ALL_VERSES;
}

export async function loadChapterVerses(chapter: number): Promise<readonly GitaVerse[]> {
  return BY_CHAPTER.get(chapter) ?? [];
}

export async function loadVerseById(id: string): Promise<GitaVerse | undefined> {
  return BY_ID.get(id);
}

export async function loadWordForWordMap(): Promise<Record<string, string>> {
  return WFW_MAP;
}

export async function loadWordForWordById(id: string): Promise<string | null> {
  return WFW_MAP[id] ?? null;
}

export async function loadConcerns(): Promise<readonly SandeshConcern[]> {
  return CONCERNS;
}
