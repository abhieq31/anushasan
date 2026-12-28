# Source Errata Ledger

Immutable raw snapshots in `sources/raw/` and checksums in `data/sources.lock.json` are never edited. Any deterministic typo fix applied during `scripts/build-gita.ts` is documented here and asserted by `scripts/validate-gita.ts`.

---

## ERRATA-001 — Besant 4th (1922) Discourse 8 Colophon (`INDESCTRUCTIBLE`)

- **ID:** `ERRATA-001`
- **Target:** `data/chapters.json` → Chapter 8 (`titleEn`)
- **Pinned Witness:** `en.wikisource.org` `Page:Bhagavad Gita - Annie Besant 4th edition.djvu/135` (`revid: 9514544`, Discourse 8 colophon, `sha256: e1968b9b5db73d26e332fe540f0d787473a38851bae5b5e8ec032af42c13366a`, raw snapshot `sources/raw/en-besant/page-135.wikitext` untouched)
- **Witness Text:** `{{c|THE YOGA OF THE INDESCTRUCTIBLE SUPREME ETERNAL.}}` → raw Title Case `"The Yoga of the Indesctructible Supreme Eternal"`
- **Applied Correction:** `"Indesctructible"` → `"Indestructible"` (`"The Yoga of the Indestructible Supreme Eternal"`), correcting the 1922 print/OCR transposition typo translating `अक्षरब्रह्मयोगः` (*Akṣarabrahmayoga*).
- **Enforcement:** Applied by `CHAPTER_TITLE_ERRATA` in `scripts/build-gita.ts` (fails if the expected witness substring disappears) and validated by `scripts/validate-gita.ts`.
