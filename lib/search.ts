import type { GitaVerse } from "./types.ts";

export type SearchMatchField =
  | "reference"
  | "speaker"
  | "english"
  | "iast"
  | "sanskrit"
  | "word_for_word";

export interface VerseSearchResult {
  verse: GitaVerse;
  score: number;
  matchedIn: SearchMatchField;
}

export function foldDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function searchVerses(
  rawQuery: string,
  verses: readonly GitaVerse[],
  wordForWord: Readonly<Record<string, string>>,
  limit = 30
): VerseSearchResult[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return [];
  }

  const refCandidate = trimmed.replace(/\s+/g, "").replace(":", ".");
  const isRefLike = /^\d{1,2}\.\d{1,2}$/.test(refCandidate);
  const foldedQuery = foldDiacritics(trimmed);
  const terms = foldedQuery
    .split(/\s+/)
    .map((t) => t.replace(/^[^a-z0-9\u0900-\u097f]+|[^a-z0-9\u0900-\u097f]+$/g, ""))
    .filter((t) => t.length > 0);

  if (terms.length === 0 && !isRefLike) {
    return [];
  }

  const results: VerseSearchResult[] = [];
  for (const verse of verses) {
    if (isRefLike && verse.id === refCandidate) {
      results.push({ verse, score: 1000, matchedIn: "reference" });
      continue;
    }

    const enFold = foldDiacritics(verse.translation_en);
    const iastFold = foldDiacritics(verse.transliteration_iast);
    const saRaw = verse.sanskrit;
    const speakerFold = foldDiacritics(verse.speaker);
    const wfwRaw = wordForWord[verse.id] ?? "";
    const wfwFold = foldDiacritics(wfwRaw);

    if (trimmed.length >= 2 && verse.id.startsWith(refCandidate)) {
      results.push({ verse, score: 500, matchedIn: "reference" });
      continue;
    }

    let score = 0;
    let matchedIn: SearchMatchField | null = null;
    let matchedAll = true;

    if (enFold.includes(foldedQuery)) {
      score += 40;
      matchedIn = "english";
    } else if (iastFold.includes(foldedQuery)) {
      score += 36;
      matchedIn = "iast";
    } else if (saRaw.includes(trimmed)) {
      score += 36;
      matchedIn = "sanskrit";
    } else if (wfwFold.includes(foldedQuery) || wfwRaw.includes(trimmed)) {
      score += 24;
      matchedIn = "word_for_word";
    }

    for (const term of terms) {
      let hit = false;
      if (enFold.includes(term)) {
        score += 10;
        matchedIn = matchedIn ?? "english";
        hit = true;
      }
      if (iastFold.includes(term)) {
        score += 8;
        matchedIn = matchedIn ?? "iast";
        hit = true;
      }
      if (saRaw.includes(term)) {
        score += 8;
        matchedIn = matchedIn ?? "sanskrit";
        hit = true;
      }
      if (speakerFold === term) {
        score += 6;
        matchedIn = matchedIn ?? "speaker";
        hit = true;
      }
      if (wfwFold.includes(term) || wfwRaw.includes(term)) {
        score += 5;
        matchedIn = matchedIn ?? "word_for_word";
        hit = true;
      }
      if (!hit) {
        matchedAll = false;
      }
    }

    if (score > 0 && matchedIn !== null) {
      if (matchedAll) {
        score += 20;
      }
      results.push({ verse, score, matchedIn });
    }
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.verse.chapter !== b.verse.chapter) return a.verse.chapter - b.verse.chapter;
    return a.verse.verse - b.verse.verse;
  });

  return results.slice(0, limit);
}
