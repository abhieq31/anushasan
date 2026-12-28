# Bhagavad Gita — Daily English Reader

A free, ad-free, 100% offline Bhagavad Gita reader in **English only** built for **Android, iOS, and Web** from a single Expo + TypeScript codebase (`abhieq31/anushasan`, bundle ID `com.abhieq31.anushasan`).

- **Zero ads, paywalls, logins, analytics, or backend.** All reading progress, bookmarks, and preferences stay on your device.
- **Zero AI-generated scripture or commentary.** Every verse and word-for-word meaning comes from pinned public-domain editions verified by SHA-256 checksums.
- **Minimal two-tab navigation.** Only **Home** and **Daily** buttons in the bottom bar.

---

## Downloads (GitHub Releases)

| Release | Assets | Notes |
|---|---|---|
| **[Android APK (`android-v1.0.0`)](https://github.com/abhieq31/anushasan/releases/tag/android-v1.0.0)** | `anushasan-android-v1.0.0-arm64.apk`, `SHA256SUMS.txt` | Standalone signed `arm64-v8a` Android release (published independently of the macOS iOS runner queue). |
| **[Multi-Platform (`v1.0.0`)](https://github.com/abhieq31/anushasan/releases/tag/v1.0.0)** | `anushasan-v1.0.0-android-arm64.apk`, `anushasan-v1.0.0-web.zip`, `SHA256SUMS.txt` *(plus `anushasan-v1.0.0-ios-unsigned.ipa` when GitHub's macOS runner is available)* | Full release bundle for Android, static offline Web PWA, and iOS. |
| **[All Releases](https://github.com/abhieq31/anushasan/releases)** | All published tags and checksums | Browse every version. |

### Installing on Android (Sideload)
1. Download `anushasan-android-v1.0.0-arm64.apk` from the [Android release](https://github.com/abhieq31/anushasan/releases/tag/android-v1.0.0) on a 64-bit (`arm64-v8a`) Android phone.
2. Open the APK file and enable **Install unknown apps** for your browser or file manager if prompted.
3. Tap **Install**. The app works completely offline right after install.

Optional integrity check:
```bash
sha256sum -c SHA256SUMS.txt
```

### Web & iOS
- **Web (PWA):** Automatically deploys via Vercel on pushes to `main`. You can also host the static offline bundle `anushasan-v1.0.0-web.zip` from the [`v1.0.0` release](https://github.com/abhieq31/anushasan/releases/tag/v1.0.0) on any static host.
- **iOS:** When `anushasan-v1.0.0-ios-unsigned.ipa` is attached, sideload it with AltStore/Sideloadly or re-sign it with your Apple Developer certificate. To build locally on macOS or with EAS Build:
  ```bash
  # Option 1: EAS Build (uses eas.json)
  npx eas build --platform ios --profile preview

  # Option 2: Local Xcode build
  CI=1 npx expo prebuild --platform ios --clean
  cd ios && pod install
  ```

---

## Features

- **Home — Chapters (`/`):** All 18 chapters (700 verses) with circular read-progress rings, a *Continue reading* quick-resume card, a dismissible 21-day reading plan banner, **Search** (`/search`), and **Saved** bookmarks (`/saved`).
- **Daily (`/daily`):** Deterministic local-date *Verse of the Day* rendered immediately from the inline `data/today-pool.json` pool (zero network fetch), plus 3 offline reading plans:
  - *The Gita in 21 days* — 63 verses (3/day)
  - *42 Essential Verses* — 42 verses (14 days, 3/day)
  - *The whole Gita* — all 700 verses (5/day)
- **Chapter View (`/chapters/[chapter]`):** Horizontal chapter selector strip (`1`–`18`), speaker-grouped verse cards, and a *Whole chapter, English reading* continuous reading toggle.
- **Verse Reader (`/verse/[id]`):** Horizontal verse strip, Annie Besant (1922) English translation, collapsible English word-for-word meanings (Bhagavan Das 1905), and a floating action pill with:
  - Save / unsave bookmark
  - Share card export (`1080×1350` PNG download on web / native share sheet on mobile)
  - Display options (`A−`/`A+` font size, Dark/Light theme toggle)
  - Previous / Next verse buttons, swipe gestures, and keyboard navigation
- **Offline PWA & On-Device Storage:**
  - Web service worker (`dist/sw.js`) precaches the app shell, fonts, and verse data for full offline reloads after the first visit.
  - Versioned `AsyncStorage` schema (`v1`) with JSON export/import and corruption recovery.
  - Strict Content-Security-Policy and cache headers configured in [`vercel.json`](vercel.json).

---

## Data Provenance & Verification

Every verse and meaning is built reproducibly from committed raw snapshots in [`sources/raw/`](sources/raw/) and locked by SHA-256 digests in [`data/sources.lock.json`](data/sources.lock.json).

| Dataset | Source & Edition | License | Role |
|---|---|---|---|
| Sanskrit text witness (700 verses) | [Sanskrit Wikisource](https://sa.wikisource.org/wiki/%E0%A4%AD%E0%A4%97%E0%A4%B5%E0%A4%A6%E0%A5%8D%E0%A4%97%E0%A5%80%E0%A4%A4%E0%A4%BE) (standard Śaṅkara recension) | Ancient text (PD) / CC BY-SA 4.0 transcription | Build-time alignment witness |
| English translation (700 verses) | Annie Besant, *The Bhagavad-Gita*, 4th ed. (Madras, 1922), via [English Wikisource](https://en.wikisource.org/wiki/Bhagavad-Gita_(Besant_4th)) | Public domain (CC BY-SA 4.0 proofread transcription) | App English text (Ch. 13 content-aligned `701 → 700`) |
| Word-for-word meanings (700/700) | Annie Besant & Bhagavan Das (1905), via [Internet Archive](https://archive.org/details/annie-besant-bhagavadgita-word-by-word) | Public Domain Mark 1.0 | Collapsible English word-by-word meanings |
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
| [`.github/workflows/release.yml`](.github/workflows/release.yml) | Tags `v*` or manual dispatch | Builds Web PWA zip, signed Android APK (≤ 25 MB), and optional unsigned iOS IPA, then publishes GitHub Release |
| [`.github/workflows/upstream-verify.yml`](.github/workflows/upstream-verify.yml) | Manual dispatch only | Checks pinned Wikimedia/GRETIL snapshots against upstream |
| [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) | After green `CI` on `main` | Optional Vercel CLI deploy when secrets are configured (otherwise Vercel Git integration deploys automatically) |

---

## Repository Layout

```text
app/                 Expo Router screens (index, daily, chapters/[chapter], verse/[id], search, saved, ...)
components/          Shared UI components (ChaptersHome, ChapterRing, PageShell, Icons, VerseDisplay)
lib/                 Pure logic, daily rotation, reading plans, storage v1, search, theme, share card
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
