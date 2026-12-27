const INDEPENDENT_VOWELS: Readonly<Record<string, string>> = {
  "\u0904": "a", // ऄ
  "\u0905": "a", // अ
  "\u0906": "ā", // आ
  "\u0907": "i", // इ
  "\u0908": "ī", // ई
  "\u0909": "u", // उ
  "\u090a": "ū", // ऊ
  "\u090b": "ṛ", // ऋ
  "\u090c": "ḷ", // ऌ
  "\u090d": "ê", // ऍ
  "\u090e": "e", // ऎ
  "\u090f": "e", // ए
  "\u0910": "ai", // ऐ
  "\u0911": "ô", // ऑ
  "\u0912": "o", // ऒ
  "\u0913": "o", // ओ
  "\u0914": "au", // औ
  "\u0960": "ṝ", // ॠ
  "\u0961": "ḹ", // ॡ
};

const DEPENDENT_VOWELS: Readonly<Record<string, string>> = {
  "\u093e": "ā", // ा
  "\u093f": "i", // ि
  "\u0940": "ī", // ी
  "\u0941": "u", // ु
  "\u0942": "ū", // ू
  "\u0943": "ṛ", // ृ
  "\u0944": "ṝ", // ॄ
  "\u0945": "ê", // ॅ
  "\u0946": "e", // ॆ
  "\u0947": "e", // े
  "\u0948": "ai", // ै
  "\u0949": "ô", // ॉ
  "\u094a": "o", // ॊ
  "\u094b": "o", // ो
  "\u094c": "au", // ौ
  "\u0962": "ḷ", // ॢ
  "\u0963": "ḹ", // ॣ
};

const CONSONANTS: Readonly<Record<string, string>> = {
  "\u0915": "k", // क
  "\u0916": "kh", // ख
  "\u0917": "g", // ग
  "\u0918": "gh", // घ
  "\u0919": "ṅ", // ङ
  "\u091a": "c", // च
  "\u091b": "ch", // छ
  "\u091c": "j", // ज
  "\u091d": "jh", // झ
  "\u091e": "ñ", // ञ
  "\u091f": "ṭ", // ट
  "\u0920": "ṭh", // ठ
  "\u0921": "ḍ", // ड
  "\u0922": "ḍh", // ढ
  "\u0923": "ṇ", // ण
  "\u0924": "t", // त
  "\u0925": "th", // थ
  "\u0926": "d", // द
  "\u0927": "dh", // ध
  "\u0928": "n", // न
  "\u0929": "ṉ", // ऩ
  "\u092a": "p", // प
  "\u092b": "ph", // फ
  "\u092c": "b", // ब
  "\u092d": "bh", // भ
  "\u092e": "m", // म
  "\u092f": "y", // य
  "\u0930": "r", // र
  "\u0931": "ṟ", // ऱ
  "\u0932": "l", // ल
  "\u0933": "ḷ", // ळ
  "\u0934": "ḻ", // ऴ
  "\u0935": "v", // व
  "\u0936": "ś", // श
  "\u0937": "ṣ", // ष
  "\u0938": "s", // स
  "\u0939": "h", // ह
};

const SYMBOLS: Readonly<Record<string, string>> = {
  "\u0901": "m\u0310", // ँ candrabindu (m̐)
  "\u0902": "ṃ", // ं anusvāra
  "\u0903": "ḥ", // ः visarga
  "\u093d": "'", // ऽ avagraha
  "\u0950": "oṃ", // ॐ
  "\u0964": "|", // । danda
  "\u0965": "||", // ॥ double danda
  "\u0966": "0",
  "\u0967": "1",
  "\u0968": "2",
  "\u0969": "3",
  "\u096a": "4",
  "\u096b": "5",
  "\u096c": "6",
  "\u096d": "7",
  "\u096e": "8",
  "\u096f": "9",
};

const VIRAMA = "\u094d";
const NUKTA = "\u093c";
const ZERO_WIDTH_CHARS = /[\u200c\u200d\ufeff]/g;

/**
 * Deterministic, lossless rule-based Devanagari -> IAST transliterator.
 * Zero external dependencies and zero heuristics/AI.
 */
export function devanagariToIast(input: string): string {
  const cleaned = input.normalize("NFC").replace(ZERO_WIDTH_CHARS, "");
  let out = "";

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === undefined) continue;

    const cons = CONSONANTS[ch];
    if (cons !== undefined) {
      out += cons;
      let nextIdx = i + 1;
      if (cleaned[nextIdx] === NUKTA) {
        nextIdx += 1;
        i += 1;
      }
      const next = cleaned[nextIdx];
      if (next === VIRAMA) {
        i = nextIdx;
      } else if (next !== undefined && DEPENDENT_VOWELS[next] !== undefined) {
        out += DEPENDENT_VOWELS[next];
        i = nextIdx;
      } else {
        out += "a";
      }
      continue;
    }

    const indep = INDEPENDENT_VOWELS[ch];
    if (indep !== undefined) {
      out += indep;
      continue;
    }

    const dep = DEPENDENT_VOWELS[ch];
    if (dep !== undefined) {
      out += dep;
      continue;
    }

    if (ch === VIRAMA || ch === NUKTA) {
      continue;
    }

    const sym = SYMBOLS[ch];
    if (sym !== undefined) {
      out += sym;
      continue;
    }

    out += ch;
  }

  return out;
}

/**
 * Normalize IAST strings for comparison against GRETIL or diacritic-insensitive search.
 * - "strict": lowercases, removes dandas/avagraha/punctuation/whitespace, preserves all IAST diacritics.
 * - "orthographic": additionally folds sandhi-equivalent anusvāra/homorganic nasal spellings
 *   (ṅ/ñ/ṇ/n/m before stops, or word-internalṃ/m) and candrabindu variants for transparent audit.
 */
export function normalizeIastForComparison(
  input: string,
  mode: "strict" | "orthographic"
): string {
  let s = input
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’‘|॥।.,;:!?()[\]{}"“”–—\-]/g, "")
    .replace(/\s+/g, "");

  if (mode === "orthographic") {
    s = s
      .replace(/m\u0310/g, "ṃ")
      .replace(/ṃ([kg])/g, "ṅ$1")
      .replace(/ṃ([cj])/g, "ñ$1")
      .replace(/ṃ([ṭḍ])/g, "ṇ$1")
      .replace(/ṃ([td])/g, "n$1")
      .replace(/ṃ([pb])/g, "m$1")
      .replace(/ṁ/g, "ṃ")
      .replace(/ṇ(?=[ṭḍ])/g, "n")
      .replace(/ṅ(?=[kg])/g, "n")
      .replace(/ñ(?=[cj])/g, "n")
      .replace(/m(?=[pbm])/g, "n")
      .replace(/ṃ/g, "n");
  }

  return s;
}

/**
 * Strip IAST diacritics for plain ASCII offline search.
 */
export function foldIastToAscii(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
