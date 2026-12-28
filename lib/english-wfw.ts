const DEVANAGARI_RE = /[\u0900-\u097F]+/g;
const COMBINING_MARKS_RE = /[\u0300-\u036f]/g;

/**
 * Extract clean English-only word meanings from Bhagavan Das (1905) semicolon-delimited gloss text.
 * Strips all Devanagari script, combining diacritics, "=" cross-references, and stray OCR fragments.
 */
export function formatEnglishWordMeanings(raw: string): string[] {
  if (!raw || !raw.trim()) {
    return [];
  }

  const segments = raw.split(/[;।॥]+/);
  const cleaned: string[] = [];

  for (const segment of segments) {
    let text = segment
      .replace(DEVANAGARI_RE, " ")
      .normalize("NFD")
      .replace(COMBINING_MARKS_RE, "")
      .replace(/=/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    // Strip leading/trailing punctuation and standalone single-letter OCR noise (e.g., "m not" -> "not")
    text = text
      .replace(/^[,.:;\-–—'"()\[\]]+/, "")
      .replace(/[,.:;\-–—'"()\[\]]+$/, "")
      .replace(/^(?:[b-hj-zB-HJ-Z])\s+(?=[a-zA-Z(])/, "")
      .replace(/\s+/g, " ")
      .trim();

    // Skip empty fragments or pure punctuation/numbers
    if (!text || !/[a-zA-Z]{2,}/.test(text)) {
      continue;
    }

    // Remove stray unclosed leading/trailing single word after a period only when clearly the next verse bleed
    const final = text.replace(/\.\s+[A-Za-z]{1,2}$/, ".").replace(/\.$/, "").trim();
    if (final.length > 0 && /[a-zA-Z]{2,}/.test(final)) {
      cleaned.push(final);
    }
  }

  return cleaned;
}
