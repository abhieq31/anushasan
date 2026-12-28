import { foldDiacritics } from "./search.ts";
import type { ChapterInfo, GitaVerse } from "./types.ts";

export interface SandeshConcernVerse {
  id: string;
  why: string;
}

export interface SandeshConcern {
  id: string;
  title: string;
  keywords: string[];
  verses: SandeshConcernVerse[];
}

export interface SandeshResult {
  verse: GitaVerse;
  why: string;
  score: number;
  sourceKind: "concern" | "bm25" | "hybrid";
  concernTitle: string | null;
}

export interface SandeshBm25Index {
  verses: readonly GitaVerse[];
  byId: Map<string, GitaVerse>;
  chaptersByNum: Map<number, ChapterInfo>;
  concerns: readonly SandeshConcern[];
  docTokens: readonly (readonly string[])[];
  docLengths: readonly number[];
  avgDocLength: number;
  idf: Map<string, number>;
  concernTokens: readonly Set<string>[];
  concernKeywordPhrases: readonly (readonly string[])[];
}

const STOPWORDS = new Set<string>([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "i", "me", "my", "myself", "we", "our", "you", "your", "he", "him", "his", "she", "her", "they", "them", "their", "it", "its",
  "to", "of", "in", "for", "on", "with", "at", "by", "from", "as", "into", "about", "like", "over", "after", "up", "down",
  "and", "or", "but", "if", "so", "that", "this", "these", "those", "not", "no", "am", "do", "does", "did", "have", "has", "had",
  "can", "could", "should", "would", "will", "just", "very", "too", "also", "when", "what", "why", "how", "who", "all", "any",
  "keep", "feel", "feeling", "want", "need", "make", "getting", "get", "much", "more", "some", "every", "always", "never",
]);

function stem(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith("ies") && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
  if (word.endsWith("tion") && word.length > 6) return word.slice(0, -4);
  if (word.endsWith("ness") && word.length > 6) return word.slice(0, -4);
  if (word.endsWith("ment") && word.length > 6) return word.slice(0, -4);
  if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("es") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("ly") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss") && word.length > 3) return word.slice(0, -1);
  return word;
}

export function tokenizeSandesh(input: string): string[] {
  const folded = foldDiacritics(input);
  const raw = folded
    .split(/[^a-z0-9\u0900-\u097f]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  return raw.map(stem);
}

export function buildSandeshIndex(
  verses: readonly GitaVerse[],
  chapters: readonly ChapterInfo[],
  wordForWord: Readonly<Record<string, string>>,
  concerns: readonly SandeshConcern[]
): SandeshBm25Index {
  const byId = new Map<string, GitaVerse>(verses.map((v) => [v.id, v]));
  const chaptersByNum = new Map<number, ChapterInfo>(chapters.map((c) => [c.chapter, c]));

  const docTokens: string[][] = [];
  const docLengths: number[] = [];
  const df = new Map<string, number>();

  for (const v of verses) {
    const chTitle = chaptersByNum.get(v.chapter)?.titleEn ?? "";
    const gloss = wordForWord[v.id] ?? "";
    const text = `${v.translation_en} ${v.translation_en} ${chTitle} ${v.speaker} ${gloss}`;
    const tokens = tokenizeSandesh(text);
    docTokens.push(tokens);
    docLengths.push(tokens.length);
    const unique = new Set(tokens);
    for (const tok of unique) {
      df.set(tok, (df.get(tok) ?? 0) + 1);
    }
  }

  const N = verses.length || 1;
  const avgDocLength = docLengths.reduce((acc, n) => acc + n, 0) / N;
  const idf = new Map<string, number>();
  for (const [tok, freq] of df.entries()) {
    idf.set(tok, Math.log(1 + (N - freq + 0.5) / (freq + 0.5)));
  }

  const concernTokens: Set<string>[] = [];
  const concernKeywordPhrases: string[][] = [];
  for (const c of concerns) {
    const kwPhrases = c.keywords.map((k) => foldDiacritics(k).trim()).filter(Boolean);
    concernKeywordPhrases.push(kwPhrases);
    const tokSet = new Set<string>(tokenizeSandesh(`${c.title} ${c.keywords.join(" ")}`));
    concernTokens.push(tokSet);
  }

  return {
    verses,
    byId,
    chaptersByNum,
    concerns,
    docTokens,
    docLengths,
    avgDocLength,
    idf,
    concernTokens,
    concernKeywordPhrases,
  };
}

export function cosineSimilarityInt8(
  queryVec: Float32Array,
  embeddingsI8: Int8Array,
  rowIndex: number,
  dim: number
): number {
  const offset = rowIndex * dim;
  let dot = 0;
  let qNorm = 0;
  let vNorm = 0;
  for (let i = 0; i < dim; i++) {
    const q = queryVec[i] ?? 0;
    const v = (embeddingsI8[offset + i] ?? 0) / 127;
    dot += q * v;
    qNorm += q * q;
    vNorm += v * v;
  }
  const denom = Math.sqrt(qNorm) * Math.sqrt(vNorm);
  return denom > 0 ? dot / denom : 0;
}

export interface SandeshHybridInput {
  queryVec: Float32Array;
  embeddingsI8: Int8Array;
  dim: number;
}

export function querySandesh(
  rawQuery: string,
  index: SandeshBm25Index,
  topK = 3,
  hybrid?: SandeshHybridInput | null
): SandeshResult[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return [];
  }

  const foldedQuery = foldDiacritics(trimmed);
  const queryTokens = tokenizeSandesh(trimmed);
  const uniqueQueryTokens = Array.from(new Set(queryTokens));

  // 1. Score curated concerns using exact phrase + stemmed keyword overlap
  const concernBoostByVerse = new Map<
    string,
    { boost: number; why: string; concernTitle: string }
  >();
  let bestConcernIdx = -1;
  let bestConcernScore = 0;

  for (let ci = 0; ci < index.concerns.length; ci++) {
    const concern = index.concerns[ci];
    const tokSet = index.concernTokens[ci];
    const phrases = index.concernKeywordPhrases[ci];
    if (!concern || !tokSet || !phrases) continue;

    let cScore = 0;
    for (const phrase of phrases) {
      if (phrase.includes(" ") && foldedQuery.includes(phrase)) {
        cScore += 4.5;
      } else if (!phrase.includes(" ")) {
        const re = new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
        if (re.test(foldedQuery)) {
          cScore += 3.5;
        }
      }
    }
    for (const qt of uniqueQueryTokens) {
      if (tokSet.has(qt)) {
        cScore += 2.0;
      }
    }

    if (cScore > bestConcernScore) {
      bestConcernScore = cScore;
      bestConcernIdx = ci;
    }

    if (cScore >= 2.0) {
      for (let vi = 0; vi < concern.verses.length; vi++) {
        const cv = concern.verses[vi];
        if (!cv) continue;
        const rankWeight = vi === 0 ? 1.0 : vi === 1 ? 0.92 : 0.85;
        const weighted = cScore * rankWeight;
        const prev = concernBoostByVerse.get(cv.id);
        if (!prev || weighted > prev.boost) {
          concernBoostByVerse.set(cv.id, {
            boost: weighted,
            why: cv.why,
            concernTitle: concern.title,
          });
        }
      }
    }
  }

  // Expand query tokens softly with top concern title/keywords if strongly matched
  const expandedTokens = new Set<string>(uniqueQueryTokens);
  if (bestConcernIdx >= 0 && bestConcernScore >= 3.5) {
    const bestConcern = index.concerns[bestConcernIdx];
    if (bestConcern) {
      for (const kw of tokenizeSandesh(bestConcern.title)) {
        expandedTokens.add(kw);
      }
    }
  }

  // 2. BM25 across all 700 verses (k1=1.5, b=0.75)
  const k1 = 1.5;
  const b = 0.75;
  const bm25Scores = new Float64Array(index.verses.length);
  let maxBm25 = 0;

  for (let i = 0; i < index.verses.length; i++) {
    const tokens = index.docTokens[i];
    const dl = index.docLengths[i] ?? 0;
    if (!tokens || dl === 0) continue;

    const tf = new Map<string, number>();
    for (const tok of tokens) {
      tf.set(tok, (tf.get(tok) ?? 0) + 1);
    }

    let score = 0;
    for (const qt of expandedTokens) {
      const f = tf.get(qt) ?? 0;
      if (f === 0) continue;
      const idfVal = index.idf.get(qt) ?? 0;
      const weight = uniqueQueryTokens.includes(qt) ? 1.0 : 0.25;
      score +=
        weight * idfVal * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * dl) / index.avgDocLength)));
    }
    bm25Scores[i] = score;
    if (score > maxBm25) maxBm25 = score;
  }

  // 3. Optional dense cosine similarity from on-device bge-micro-v2 embeddings
  let maxVec = 0;
  let minVec = 1;
  const vecScores = hybrid ? new Float64Array(index.verses.length) : null;
  if (hybrid && vecScores) {
    for (let i = 0; i < index.verses.length; i++) {
      const sim = cosineSimilarityInt8(hybrid.queryVec, hybrid.embeddingsI8, i, hybrid.dim);
      vecScores[i] = sim;
      if (sim > maxVec) maxVec = sim;
      if (sim < minVec) minVec = sim;
    }
  }

  // 4. Fuse scores deterministically
  let maxConcern = 0;
  for (const c of concernBoostByVerse.values()) {
    if (c.boost > maxConcern) maxConcern = c.boost;
  }

  const ranked: SandeshResult[] = [];
  for (let i = 0; i < index.verses.length; i++) {
    const verse = index.verses[i];
    if (!verse) continue;
    const bmNorm = maxBm25 > 0 ? (bm25Scores[i] ?? 0) / maxBm25 : 0;
    const concernHit = concernBoostByVerse.get(verse.id);
    const cNorm = maxConcern > 0 && concernHit ? concernHit.boost / maxConcern : 0;
    const vecRange = maxVec - minVec;
    const vNorm =
      vecScores && vecRange > 0 ? ((vecScores[i] ?? 0) - minVec) / vecRange : 0;

    const totalScore = hybrid
      ? cNorm * 0.52 + bmNorm * 0.24 + vNorm * 0.24
      : cNorm * 0.7 + bmNorm * 0.3;

    if (totalScore <= 0.001) continue;

    let why: string;
    let sourceKind: SandeshResult["sourceKind"];
    if (concernHit) {
      why = concernHit.why;
      sourceKind = hybrid ? "hybrid" : "concern";
    } else {
      const chTitle = index.chaptersByNum.get(verse.chapter)?.titleEn ?? `Chapter ${verse.chapter}`;
      const matchedTerms = uniqueQueryTokens
        .filter((qt) => (index.docTokens[i] ?? []).includes(qt))
        .slice(0, 3);
      const topic = matchedTerms.length > 0 ? matchedTerms.join(", ") : chTitle;
      why = `Ch. ${verse.chapter} (${chTitle}) — ${verse.speaker} on ${topic}.`;
      sourceKind = hybrid ? "hybrid" : "bm25";
    }

    ranked.push({
      verse,
      why,
      score: Number(totalScore.toFixed(6)),
      sourceKind,
      concernTitle: concernHit?.concernTitle ?? null,
    });
  }

  ranked.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.verse.chapter !== b.verse.chapter) return a.verse.chapter - b.verse.chapter;
    return a.verse.verse - b.verse.verse;
  });

  return ranked.slice(0, topK);
}
