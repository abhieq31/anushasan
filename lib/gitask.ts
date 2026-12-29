import { foldDiacritics } from "./search.ts";
import { querySandesh, type SandeshBm25Index, type SandeshHybridInput, type SandeshResult } from "./sandesh.ts";

export type GitAskMatchMode =
  | "verse_ref"
  | "chapter_ref"
  | "topic_match"
  | "expanded_match"
  | "lexical_match"
  | "foundational_fallback";

export interface GitAskReply {
  question: string;
  heading: string;
  summaryLine: string;
  mode: GitAskMatchMode;
  results: SandeshResult[];
  isFallback: boolean;
}

const FOUNDATIONAL_IDS: readonly string[] = ["2.47", "6.5", "12.13"];

interface SynonymRule {
  pattern: RegExp;
  expansion: string;
}

const MODERN_SYNONYM_RULES: readonly SynonymRule[] = [
  {
    pattern: /\b(burnout|burned\s*out|burnt\s*out|exhausted|exhaustion|overworked|fatigue|tired|drained)\b/i,
    expansion: "restless mind steadiness duty action peace balance",
  },
  {
    pattern: /\b(job|career|office|boss|manager|colleague|coworker|workplace|interview|salary|promotion|exam|exams|grades|study|studying|results?|outcome|outcomes)\b/i,
    expansion: "action fruit outcome duty karma detachment work anxiety",
  },
  {
    pattern: /\b(heartbreak|heartbroken|breakup|lonely|loneliness|alone|sad|sadness|depressed|depression|hopeless|grief|sorrow|crying)\b/i,
    expansion: "grief sorrow steadiness equanimity comfort self",
  },
  {
    pattern: /\b(overthinking|ruminating|insomnia|sleep|sleeping|scrolling|phone|social\s*media|addiction|addicted|distracted|distraction)\b/i,
    expansion: "restless mind control concentration focus senses meditation",
  },
  {
    pattern: /\b(betray|betrayed|betrayal|toxic|enemy|enemies|unfair|backstab|hurt\s*me|revenge)\b/i,
    expansion: "forgiveness anger enemy friend hatred equanimity",
  },
  {
    pattern: /\b(meaning|purpose|destiny|direction|lost|calling|why\s+am\s+i\s+here)\b/i,
    expansion: "duty dharma path own nature action",
  },
  {
    pattern: /\b(rejection|rejected|fail|failed|failure|mistake|mistakes|regret|regrets|guilt|guilty|shame)\b/i,
    expansion: "failure success equanimity confession forgiveness action",
  },
  {
    pattern: /\b(death|dying|mortality|funeral|passed\s+away|loss\s+of|impermanent)\b/i,
    expansion: "death eternal self grief indestructible",
  },
  {
    pattern: /\b(money|wealth|finance|financial|debt|poor|rich|greed|greedy|profit|material)\b/i,
    expansion: "greed desire contentment detachment wealth",
  },
  {
    pattern: /\b(family|parents|mother|father|marriage|spouse|husband|wife|partner|relationship|relationships|friend|friends|love)\b/i,
    expansion: "attachment compassion friend equal love family",
  },
  {
    pattern: /\b(compare|comparing|comparison|jealous|jealousy|envy|envious|insecure|insecurity|inferior|behind)\b/i,
    expansion: "envy own duty comparison equanimity contentment",
  },
  {
    pattern: /\b(leader|leadership|team|lead|leading|responsibility|accountable|decision|decisions|decide|postpone|postponing)\b/i,
    expansion: "decision duty action courage leadership example",
  },
  {
    pattern: /\b(calm|peace|peaceful|meditate|meditation|mindfulness|stress|stressed|stressful|overwhelmed|panic|anxious|anxiety|worried|worry)\b/i,
    expansion: "peace restless mind steadiness worry fear anxiety equanimity",
  },
  {
    pattern: /\b(habit|habits|lazy|laziness|procrastinate|procrastinating|procrastination|consistency|consistent|routine|diet|discipline|self-control)\b/i,
    expansion: "discipline procrastination action practice moderation",
  },
  {
    pattern: /\b(ego|arrogant|arrogance|pride|proud|humble|humility|flattery|flatterers|praise|criticism|criticize|insult|insulted)\b/i,
    expansion: "pride humility praise blame honor dishonor equanimity",
  },
  {
    pattern: /\b(god|faith|devotion|devoted|pray|prayer|surrender|trust\s+god|divine|worship)\b/i,
    expansion: "devotion faith surrender refuge worship",
  },
  {
    pattern: /\b(truth|truthful|lie|lying|lied|honest|honesty|integrity|cheat|cheating|corrupt)\b/i,
    expansion: "truth austerity honesty integrity speech",
  },
  {
    pattern: /\b(change|changes|uncertain|uncertainty|future|unknown|scared|afraid|fear)\b/i,
    expansion: "fear courage uncertainty impermanence steadiness",
  },
  {
    pattern: /\b(patience|impatient|rush|hurry|wait|waiting|slow)\b/i,
    expansion: "patience forbearance steadiness endurance peace",
  },
  {
    pattern: /\b(anger|angry|rage|furious|irritated|frustrated|frustration|temper|yell|shout)\b/i,
    expansion: "anger wrath desire calmness control",
  },
];

const VERSE_REF_PATTERNS: readonly RegExp[] = [
  /\b(?:bhagavad\s*gita|gita|bg)\s*(\d{1,2})\s*[:.]\s*(\d{1,2})\b/i,
  /\b(?:chapter|ch\.?|discourse)\s*(\d{1,2})\s*[, ]+\s*(?:verse|v\.?|sloka|shloka)\s*(\d{1,2})\b/i,
  /(?:^|[^\d])(\d{1,2})\s*[:.]\s*(\d{1,2})(?:$|[^\d])/,
];

const CHAPTER_REF_RE = /\b(?:chapter|ch\.?|discourse)\s*(\d{1,2})\b/i;

const REF_STOPWORDS = new Set<string>([
  "what", "does", "do", "did", "say", "says", "said", "mean", "means", "meaning",
  "tell", "me", "about", "read", "show", "explain", "verse", "chapter", "ch",
  "discourse", "bg", "gita", "bhagavad", "in", "of", "the", "a", "an", "is",
  "on", "from", "please", "give", "find", "and", "to", "for", "with", "that",
  "this", "it", "v", "sloka", "shloka",
]);

function extractVerseRef(input: string): { chapter: number; verse: number; rawMatch: string } | null {
  for (const re of VERSE_REF_PATTERNS) {
    const match = re.exec(input);
    if (!match) continue;
    const ch = Number.parseInt(match[1] ?? "", 10);
    const vs = Number.parseInt(match[2] ?? "", 10);
    if (ch >= 1 && ch <= 18 && vs >= 1 && vs <= 78) {
      return { chapter: ch, verse: vs, rawMatch: match[0] };
    }
  }
  return null;
}

function hasExtraTopicTerms(queryWithoutRef: string): boolean {
  const folded = foldDiacritics(queryWithoutRef);
  const tokens = folded
    .split(/[^a-z0-9]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !REF_STOPWORDS.has(t));
  return tokens.length >= 2;
}

function buildFoundationalFallback(question: string, index: SandeshBm25Index): GitAskReply {
  const results: SandeshResult[] = [];
  for (const id of FOUNDATIONAL_IDS) {
    const verse = index.byId.get(id);
    if (!verse) continue;
    const chTitle = index.chaptersByNum.get(verse.chapter)?.titleEn ?? `Chapter ${verse.chapter}`;
    results.push({
      verse,
      why: `Foundational verse — Chapter ${verse.chapter} (${chTitle}), spoken by ${verse.speaker}.`,
      score: 0.5,
      sourceKind: "bm25",
      concernTitle: null,
    });
  }
  return {
    question,
    heading: "Foundational Verses",
    summaryLine:
      "No close topic match was found for that phrasing. Try a plain life topic (duty, anger, worry, rest) or a verse reference like 2.47. Here are three foundational passages.",
    mode: "foundational_fallback",
    results,
    isFallback: true,
  };
}

function buildChapterReply(
  question: string,
  chapterNum: number,
  index: SandeshBm25Index
): GitAskReply | null {
  const chInfo = index.chaptersByNum.get(chapterNum);
  if (!chInfo) return null;

  const chapterVerses = index.verses.filter((v) => v.chapter === chapterNum);
  if (chapterVerses.length === 0) return null;

  const picked = new Map<string, SandeshResult>();

  for (const concern of index.concerns) {
    for (const cv of concern.verses) {
      if (picked.size >= 3) break;
      const verse = index.byId.get(cv.id);
      if (verse && verse.chapter === chapterNum && !picked.has(verse.id)) {
        picked.set(verse.id, {
          verse,
          why: cv.why,
          score: 1,
          sourceKind: "concern",
          concernTitle: concern.title,
        });
      }
    }
    if (picked.size >= 3) break;
  }

  const candidateIndices = [
    0,
    Math.floor((chapterVerses.length - 1) / 2),
    chapterVerses.length - 1,
  ];
  for (const idx of candidateIndices) {
    if (picked.size >= 3) break;
    const verse = chapterVerses[idx];
    if (verse && !picked.has(verse.id)) {
      picked.set(verse.id, {
        verse,
        why: `Chapter ${chapterNum} (${chInfo.titleEn}) — spoken by ${verse.speaker}.`,
        score: 0.8,
        sourceKind: "bm25",
        concernTitle: null,
      });
    }
  }

  for (const verse of chapterVerses) {
    if (picked.size >= 3) break;
    if (!picked.has(verse.id)) {
      picked.set(verse.id, {
        verse,
        why: `Chapter ${chapterNum} (${chInfo.titleEn}) — spoken by ${verse.speaker}.`,
        score: 0.7,
        sourceKind: "bm25",
        concernTitle: null,
      });
    }
  }

  return {
    question,
    heading: `Chapter ${chapterNum} · ${chInfo.titleEn}`,
    summaryLine: `${chInfo.verseCount} verses in Chapter ${chapterNum}. Showing ${picked.size} key passages from the verified English text.`,
    mode: "chapter_ref",
    results: Array.from(picked.values()),
    isFallback: false,
  };
}

function getSynonymExpansion(question: string): string {
  const parts: string[] = [];
  for (const rule of MODERN_SYNONYM_RULES) {
    if (rule.pattern.test(question)) {
      parts.push(rule.expansion);
    }
  }
  return parts.join(" ");
}

function countConcernHits(results: readonly SandeshResult[]): number {
  let count = 0;
  for (const r of results) {
    if (r.concernTitle !== null) count += 1;
  }
  return count;
}

export function answerGitAsk(
  rawQuery: string,
  index: SandeshBm25Index,
  hybrid?: SandeshHybridInput | null
): GitAskReply {
  const question = rawQuery.trim();
  if (!question) {
    return buildFoundationalFallback(question, index);
  }

  // 1. Direct verse reference lookup (e.g., "2.47", "BG 2:47", "chapter 2 verse 47")
  const verseRef = extractVerseRef(question);
  if (verseRef) {
    const id = `${verseRef.chapter}.${verseRef.verse}`;
    const exact = index.byId.get(id);
    if (exact) {
      const chTitle =
        index.chaptersByNum.get(exact.chapter)?.titleEn ?? `Chapter ${exact.chapter}`;
      const directItem: SandeshResult = {
        verse: exact,
        why: `Direct passage — Chapter ${exact.chapter} (${chTitle}), spoken by ${exact.speaker}.`,
        score: 1,
        sourceKind: "concern",
        concernTitle: null,
      };
      const remainder = question.replace(verseRef.rawMatch, " ").trim();
      const results: SandeshResult[] = [directItem];
      if (hasExtraTopicTerms(remainder)) {
        const extra = querySandesh(remainder, index, 3, hybrid);
        for (const item of extra) {
          if (results.length >= 3) break;
          if (item.verse.id !== exact.id) {
            results.push(item);
          }
        }
      }
      return {
        question,
        heading: `Bhagavad Gita ${exact.id}`,
        summaryLine: `Direct lookup from Chapter ${exact.chapter} (${chTitle}), spoken by ${exact.speaker}.`,
        mode: "verse_ref",
        results,
        isFallback: false,
      };
    }
  }

  // 2. Direct chapter reference lookup (e.g., "Tell me about Chapter 4")
  const chapterMatch = CHAPTER_REF_RE.exec(question);
  if (chapterMatch) {
    const chapterNum = Number.parseInt(chapterMatch[1] ?? "", 10);
    if (chapterNum >= 1 && chapterNum <= 18) {
      const chapterReply = buildChapterReply(question, chapterNum, index);
      if (chapterReply) {
        return chapterReply;
      }
    }
  }

  // 3. Primary offline Sandesh retrieval (BM25 + 40-concern map + optional on-device vector hybrid)
  const primary = querySandesh(question, index, 3, hybrid);
  const primaryConcernCount = countConcernHits(primary);

  // 4. Deterministic everyday modern synonym expansion when primary lacks a concern hit or < 3 hits
  const expansion = getSynonymExpansion(question);
  if (expansion && (primaryConcernCount === 0 || primary.length < 3)) {
    const expandedResults = querySandesh(`${question} ${expansion}`, index, 3, hybrid);
    const expandedConcernCount = countConcernHits(expandedResults);
    if (expandedConcernCount > primaryConcernCount || expandedResults.length > primary.length) {
      const topTopic = expandedResults.find((r) => r.concernTitle !== null)?.concernTitle ?? null;
      return {
        question,
        heading: topTopic ? `Guidance on ${topTopic}` : "Related Gita Passages",
        summaryLine: hybrid
          ? `Matched ${expandedResults.length} verified English verses using offline hybrid retrieval.`
          : `Matched ${expandedResults.length} verified English verses using offline topic expansion.`,
        mode: "expanded_match",
        results: expandedResults,
        isFallback: false,
      };
    }
  }

  if (primary.length === 0) {
    return buildFoundationalFallback(question, index);
  }

  const topConcern = primary.find((r) => r.concernTitle !== null)?.concernTitle ?? null;
  if (topConcern) {
    return {
      question,
      heading: topConcern,
      summaryLine: hybrid
        ? `Showing ${primary.length} grounded verses ranked offline with on-device hybrid search.`
        : `Showing ${primary.length} grounded verses from the verified offline topic map and 700-verse index.`,
      mode: "topic_match",
      results: primary,
      isFallback: false,
    };
  }

  return {
    question,
    heading: "Matching Gita Passages",
    summaryLine: hybrid
      ? `Showing ${primary.length} closest verses from the 700-verse offline hybrid index.`
      : `Showing ${primary.length} closest verses matched directly against the 700-verse English text.`,
    mode: "lexical_match",
    results: primary,
    isFallback: false,
  };
}
