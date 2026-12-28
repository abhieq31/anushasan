import chaptersJson from "../data/chapters.json";
import type { ChapterInfo } from "./types.ts";

export { ATTRIBUTES, TODAY_POOL, TODAY_POOL_BY_ID } from "./today-catalog.ts";

export const CHAPTERS: readonly ChapterInfo[] = chaptersJson as readonly ChapterInfo[];

export const CHAPTERS_BY_NUMBER: ReadonlyMap<number, ChapterInfo> = new Map<number, ChapterInfo>(
  CHAPTERS.map((c) => [c.chapter, c])
);

export function parseVerseId(id: string): { chapter: number; verse: number } | null {
  const match = /^(\d{1,2})\.(\d{1,2})$/.exec(id);
  if (!match) return null;
  const chapter = Number.parseInt(match[1] ?? "", 10);
  const verse = Number.parseInt(match[2] ?? "", 10);
  const info = CHAPTERS_BY_NUMBER.get(chapter);
  if (!info || verse < 1 || verse > info.verseCount) return null;
  return { chapter, verse };
}

/**
 * Compute the previous or next verse ID across chapter boundaries using CHAPTERS metadata.
 * Works synchronously with zero fetch.
 */
export function getAdjacentVerseId(
  id: string,
  delta: -1 | 1,
  chapters: readonly ChapterInfo[] = CHAPTERS
): string | null {
  const parsed = parseVerseId(id);
  if (!parsed) return null;
  const currentChapter = chapters.find((c) => c.chapter === parsed.chapter);
  if (!currentChapter) return null;

  if (delta === 1) {
    if (parsed.verse < currentChapter.verseCount) {
      return `${parsed.chapter}.${parsed.verse + 1}`;
    }
    const nextChapter = chapters.find((c) => c.chapter === parsed.chapter + 1);
    return nextChapter ? `${nextChapter.chapter}.1` : null;
  }

  if (parsed.verse > 1) {
    return `${parsed.chapter}.${parsed.verse - 1}`;
  }
  const prevChapter = chapters.find((c) => c.chapter === parsed.chapter - 1);
  return prevChapter ? `${prevChapter.chapter}.${prevChapter.verseCount}` : null;
}
