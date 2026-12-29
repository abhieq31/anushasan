# Bhagavad Gita — Daily English Reader

A free, ad-free, 100% offline Bhagavad Gita reader in **English only** built for **Android, iOS, and Web** from a single Expo + TypeScript codebase (`abhieq31/anushasan`, bundle ID `com.abhieq31.anushasan`).

- **Free, ad-free, 100% offline.** Zero paywalls, logins, analytics, or backend. All reading progress, bookmarks, and preferences stay on your device.
- **Zero AI-generated scripture or commentary.** Every verse, word-for-word meaning, and **GitAsk** answer comes from pinned public-domain editions verified by SHA-256 checksums.
- **Minimal three-tab navigation.** Only **Home**, **Daily**, and **GitAsk** buttons in the bottom bar.

---

## Downloads (GitHub Releases)

| Release | Assets | Notes |
|---|---|---|
| **[Android APK (`android-v1.1.0`)](https://github.com/abhieq31/anushasan/releases/tag/android-v1.1.0)** | `anushasan-android-v1.1.0-arm64.apk`, `SHA256SUMS.txt` | Standalone signed `arm64-v8a` Android release (≤ 25 MB, published independently of the macOS iOS runner queue). |
| **[Multi-Platform (`v1.1.0`)](https://github.com/abhieq31/anushasan/releases/tag/v1.1.0)** | `anushasan-v1.1.0-android-arm64.apk`, `anushasan-v1.1.0-web.zip`, `SHA256SUMS.txt` *(plus `anushasan-v1.1.0-ios-unsigned.ipa` when Xcode 26 / Swift 6.2 is available on the hosted macOS runner)* | Full release bundle for Android, static offline Web PWA, and iOS. |
| **[All Releases](https://github.com/abhieq31/anushasan/releases)** | All published tags and checksums | Browse every version (including `v1.0.0`). |

### Installing on Android (Sideload)
1. Download `anushasan-android-v1.1.0-arm64.apk` from the [Android release](https://github.com/abhieq31/anushasan/releases/tag/android-v1.1.0) on a 64-bit (`arm64-v8a`) Android phone.
2. Open the APK file and enable **Install unknown apps** for your browser or file manager if prompted.
3. Tap **Install**. The app works completely offline right after install.

Optional integrity check:
```bash
sha256sum -c SHA256SUMS.txt
```

### Web & iOS
- **Web (PWA):** Automatically deploys via Vercel on pushes to `main`. You can also host the static offline bundle `anushasan-v1.1.0-web.zip` from the [`v1.1.0` release](https://github.com/abhieq31/anushasan/releases/tag/v1.1.0) on any static host. Install to your home screen for standalone mode with **Daily Verse** and **GitAsk** app shortcuts.
- **iOS:** When `anushasan-v1.1.0-ios-unsigned.ipa` is attached, sideload it with AltStore/Sideloadly or re-sign it with your Apple Developer certificate. To build locally on macOS (Xcode 26 / Swift 6.2+) or with EAS Build:
  ```bash
  # Option 1: EAS Build (uses eas.json)
  npx eas build --platform ios --profile preview

  # Option 2: Local Xcode build
  CI=1 npx expo prebuild --platform ios --clean
  cd ios && pod install
  ```

---

## What's New in `v1.1.0` — Celestial Sanctuary & GitAsk

- **GitAsk — Zero-API Offline Q&A (`/gitask`):** Ask any life question, modern topic (burnout, exams, stress, anger, relationships), chapter (`Chapter 4`), or direct verse reference (`2.47`, `BG 2:47`) and receive instant verbatim Bhagavad Gita answers on-device with zero API keys and zero AI-generated text (powered by BM25 + 40 curated topics + deterministic modern synonym expansion, plus an optional local web-only `bge-micro-v2` semantic boost).
- **Proper Native & Standalone App Experience (Android, iOS & Web):** Live `ThemePreferenceContext` switching across every native screen, edge-to-edge Android navigation bar & iOS swipe-back stack transitions, safe-area inset handling on the floating Verse Reader dock, keyboard-aware scrolling, matching `#030508` native splash screen, iOS standalone PWA meta tags, dynamic `theme-color` sync, and PWA launcher shortcuts (`Daily`, `GitAsk`).
- **Midnight Obsidian & Warm Ivory Parchment Themes:** High-contrast WCAG AAA/AA palettes with **Celestial Cyan + Sacred Gold** (dark) and **Deep Peacock Ink + Temple Bronze** (light), plus a **one-tap theme switcher** right in the Home header.
- **Celestial Mandala Watermarks (`SacredHalo`):** Pure zero-dependency geometric mandala rings behind featured sanctuary cards, paired with **golden completion rings** on finished chapters (`ChapterRing`).
- **Contemplation / Focus Mode:** Tap the focus icon in the Verse Reader floating dock (or press `Esc` on desktop) to hide chrome and rest with a single verse in serene stillness.
- **Auto-Scrolling Strips, Position Hairline & Toast Feedback:** Active chapter and verse tabs scroll smoothly into view, a `3px` hairline tracks position inside the chapter, and quiet confirmation pills appear when saving or sharing.
- **Scannable Word-by-Word Lexicon Chips:** Bhagavan Das (1905) word-for-word English meanings rendered as numbered, tactile study tokens.
- **Explore by Life Question & Landmark Verses (Search):** Quick-jump chips for iconic verses (`BG 2.47`, `2.20`, `6.5`, `6.26`, `12.13`, `18.63`) and 40 curated life questions mapped offline to verified Gita verses (`sandesh-concerns.json` precached in `sw.js`).
- **Gallery-Grade `1080×1350` PNG Share Cards:** Rounded sanctuary panel, subtle mandala watermark, golden accent rule, and adaptive serif sizing for long verses.
- **Offline JSON Backup & Restore:** Export and restore all reading progress, bookmarks, and theme preferences directly from **Saved Verses**.

---

## Features

- **Home — Chapters (`/`):** All 18 chapters (700 verses) with circular read-progress rings, a *Journey* progress card with *Continue reading* quick-resume, one-tap theme toggle, dismissible 21-day reading plan banner, **Search** (`/search`), and **Saved** bookmarks (`/saved`).
- **Daily (`/daily`):** Deterministic local-date *Verse of the Day* rendered immediately from the inline `data/today-pool.json` pool (zero network fetch), attribute badge, quick bookmark button, and 3 offline reading plans with live progress bars:
  - *The Gita in 21 days* — 63 verses (3/day)
  - *42 Essential Verses* — 42 verses (14 days, 3/day)
  - *The whole Gita* — all 700 verses (5/day)
- **GitAsk (`/gitask`, `/sandesh` redirects here):** Conversational offline Q&A interface with starter question pills, direct verse/chapter lookup, modern everyday synonym expansion, honest foundational-verse fallback, inline bookmarking, and optional local web-only semantic reranking (`bge-micro-v2`).
- **Chapter View (`/chapters/[chapter]`):** Auto-scrolling chapter selector strip (`1`–`18`), chapter hero card with completion bar, speaker-grouped verse cards with subtle read/saved indicators, and a *Whole chapter, English reading* continuous reading toggle.
- **Verse Reader (`/verse/[id]`):** Auto-scrolling verse strip, chapter position hairline, Annie Besant (1922) English translation, collapsible numbered English word-for-word lexicon chips (Bhagavan Das 1905), and a safe-area-aware floating action pill with Save, Share (`1080×1350` PNG), Display options (`A−`/`A+`, Dark/Light), Focus mode (`Esc`), and Prev/Next/swipe/keyboard navigation.
- **Offline PWA & On-Device Storage:**
  - Web service worker (`dist/sw.js`) precaches the app shell, fonts, `gita.json`, `word-for-word.json`, and `sandesh-concerns.json` for full offline reloads after the first visit.
  - Versioned `AsyncStorage` schema (`v1`) with JSON export/import and corruption recovery.
  - Strict Content-Security-Policy and cache headers configured in [`vercel.json`](vercel.json).

---

## Data Provenance & Verification

Every verse and meaning is built reproducibly from committed raw snapshots in [`sources/raw/`](sources/raw/) and locked by SHA-256 digests in [`data/sources.lock.json`](data/sources.lock.json).

| Dataset | Source & Edition | License | Role |
|---|---|---|---|
| Sanskrit text witness (700 verses) | [Sanskrit Wikisource](https://sa.wikisource.org/wiki/%E0%A4%AD%E0%A4%97%E0%A4%B5%E0%A4%A6%E0%A5%8D%E0%A4%97%E0%A5%80%E0%A4%A4%E0%A4%BE) (standard Śaṅkara recension) | Ancient text (PD) / CC BY-SA 4.0 transcription | Build-time alignment witness |
| English translation (700 verses) | Annie Besant, *The Bhagavad-Gita*, 4th ed. (Madras, 1922), via [English Wikisource](https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)) | Public domain (CC BY-SA 4.0 proofread transcription) | App English text (Ch. 13 content-aligned `701 → 700`) |
| Word-for-word meanings (700/700) | Annie Besant & Bhagavan Das (1905), via [Internet Archive](https://archive.org/details/annie-besant-bhagavadgita-word-by-word) | Public Domain Mark 1.0 | Collapsible English lexicon chips |
| Life-question index (40 topics) | Curated verse mapping in [`data/sandesh-concerns.json`](data/sandesh-concerns.json) | Repository MIT/PD metadata | Offline *Explore by Life Question* topic links |
| IAST audit witness | [GRETIL `bhagvg_u.htm`](https://gretil.sub.uni-goettingen.de/gretil/1_sanskr/2_epic/mbh/ext/bhagvg_u.htm) | Academic reference | Test-only audit ([`data/IAST_GRETIL_AUDIT.md`](data/IAST_GRETIL_AUDIT.md)) |

Full revision IDs, alignment decisions, errata, and open risks:
- [`CREDITS.md`](CREDITS.md) — complete source provenance, 301 snapshot hashes, and font licenses
- [`data/ERRATA.md`](data/ERRATA.md) — documented OCR typo correction (`ERRATA-001`, Discourse 8 colophon)
- [`RISKS.md`](RISKS.md) — tracked build-time `npm audit` advisories and Metro web bundle notes

---

## Tech Stack & Quality Budgets

- **App Framework:** Expo SDK `58.1.5`, Expo Router `58.1.2`, React Native `0.88.2`, React `19.3.0`, React Native Web `0.21.4`, TypeScript `~6.0.3`
- **Storage & Native:** `@react-native-async-storage/async-storage`, `expo-file-system`, `expo-notifications`, `expo-sharing`, `react-native-view-shot`
- **Typography (SIL OFL 1.1):** Newsreader (`@expo-google-fonts/newsreader`), IBM Plex Mono (`@expo-google-fonts/ibm-plex-mono`), Noto Serif Devanagari (`@expo-google-fonts/noto-serif-devanagari`, bundled for data completeness; UI is English-only)
- **CI-Enforced Budgets:**
  - Lighthouse mobile: **Performance ≥ 0.95**, **Accessibility 1.00**
  - Web initial JavaScript: **≤ 250 KB gzipped** (`resource-summary:script:size ≤ 256,000` bytes)
  - Accessibility: **axe-core 0 serious/critical violations** (dark & light themes)
  - Android release APK (`arm64-v8a`): **≤ 25 MB** (R8 minify, resource shrinking, and compressed native libs via `expo.useLegacyPackaging=true`)

---

## Development, Testing & Verification

Requires **Node.js 22+**.

```bash
npm ci                 # install pinned dependencies
npm run web            # start Expo web dev server
npm run android        # start Expo for Android
npm run ios            # start Expo for iOS
```

### Quality Checks & Builds

| Command | Description |
|---|---|
| `npm run typecheck` | Strict TypeScript check (`tsc --noEmit`, no `any`) |
| `npm run lint` | Custom AST lint (`scripts/lint.ts`) + ESLint (`eslint-config-expo`) |
| `npm run data:check` | Offline SHA-256 verification, data build, validation & byte-reproducibility check |
| `npm run data:check:upstream` | Online check against live Wikimedia & GRETIL sources |
| `npm test` | Node.js unit test suite (`tests/*.test.ts`) |
| `npm run build:web` | Static Expo web export + PWA service worker (`dist/sw.js`) + 250 KB gz JS gate |
| `npm run test:e2e` | Playwright E2E, offline PWA reload, English-only check, and axe-core scans |
| `npm run test:lhci` | Lighthouse CI assertions (`lighthouserc.json`) |

---

## CI & Release Workflows

| Workflow | Trigger | Purpose |
|---|---|---|
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | Push / PR to `main` | Typecheck, lint, offline data check, unit tests, web build, Playwright + axe, and LHCI |
| [`.github/workflows/release-android.yml`](.github/workflows/release-android.yml) | Tags `android-v*` or manual dispatch | Builds, signs, verifies (≤ 25 MB), and publishes standalone Android APK GitHub Release |
| [`.github/workflows/release.yml`](.github/workflows/release.yml) | Tags `v*` or manual dispatch | Builds Web PWA zip, signed Android APK (≤ 25 MB), and optional unsigned iOS IPA (selects Xcode 26 when installed), then publishes GitHub Release |
| [`.github/workflows/upstream-verify.yml`](.github/workflows/upstream-verify.yml) | Manual dispatch only | Checks pinned Wikimedia/GRETIL snapshots against upstream |
| [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) | After green `CI` on `main` | Optional Vercel CLI deploy when secrets are configured (otherwise Vercel Git integration deploys automatically) |

---

## Repository Layout

```text
app/                 Expo Router screens (index, daily, gitask, chapters/[chapter], verse/[id], search, saved, ...)
components/          Shared UI components (ChaptersHome, ChapterRing, SacredHalo, PageShell, Icons, VerseDisplay)
lib/                 Pure logic, GitAsk, Sandesh BM25, daily rotation, reading plans, storage v1, search, theme, share card
data/                Generated JSON datasets, SHA-256 lockfile, ERRATA.md, IAST_GRETIL_AUDIT.md
sources/raw/         301 committed offline source snapshots (Wikimedia + GRETIL + 1905 PDF)
scripts/             Data build/validation, reproducibility check, web build, AST lint, worklets patch
tests/               node:test unit test suites
e2e/                 Playwright E2E, offline PWA, and axe-core tests
.github/workflows/   CI, standalone Android release, multi-platform release, deploy, upstream verify
```

---

## Credits

All scripture translations, word-for-word meanings, fonts, and editorial notes are attributed in [`CREDITS.md`](CREDITS.md).
