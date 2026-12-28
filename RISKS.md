# Open Risks & Known Advisories

Tracked transparently alongside each milestone. No advisories or compromises are hidden.

---

## 1. Transitive `npm audit` Advisories (Left Untouched)

`npm audit` reports **3 moderate** severity entries originating from a single transitive dependency (`minimatch`) inside Expo's build-time fingerprinting package. Left untouched per decision #6 because `npm audit fix --force` downgrades `expo` from SDK `58` to SDK `52` (breaking major downgrade).

| Package | Severity | Advisories | Dependency Path | Runtime Exposure |
|---|---|---|---|---|
| `minimatch` (`7.0.0 - 11.0.7`) | moderate | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) (globparts amplification DoS), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) (`minimatch.escape()` mismatch) | `expo` → `@expo/fingerprint` → `minimatch` | **Build-time CLI only.** Never bundled into the web, Android, or iOS app runtime. |
| `@expo/fingerprint` (`>=0.11.12-canary-...`) | moderate | Transitive via `minimatch` | `expo` → `@expo/fingerprint` | Build-time CLI only. |
| `expo` (`>=53.0.0-canary-...`) | moderate | Transitive via `@expo/fingerprint` | Direct dependency (SDK `~58.1.5`) | Framework package; affected sub-package is CLI-only. |

**Mitigation / re-check trigger:** Re-run `npm audit` when upgrading Expo SDK minor/patch releases; accept upstream fix once `@expo/fingerprint` bumps `minimatch >= 11.0.8`.

---

## 2. Web Bundle Size & `metro.config.js` Internal Stubs

- Unoptimized Expo Router (`~58.1.2`) + React Native Web (`~0.21.4`) emits ~`300.7 KB` gzipped initial JS even for a blank `<View><Text>` route.
- To meet the **`≤ 250 KB` gzipped** initial web JS budget (and Lighthouse `script:size ≤ 256,000` bytes) without leaving the approved Expo SDK 58 + Expo Router stack, `metro.config.js` stubs strictly unused native/navigation/layout sub-modules (`Tabs`, `Stack`, `Drawer`, `TopTabs`, `JSStack`, `experimental-stack`, `native-tabs`, `TabRouter`, `DrawerRouter`, `link/zoom`, `link/preview`, `Sitemap`/`useSitemap`, `head`/`react-helmet-async`, `domComponents`, `splash`, `react-native-screens`, `react-native-safe-area-context`, `isLocaleRTL`, `StyleSheet/validate`, `Animated`, lists, media/image loaders, legacy touchables, `AccessibilityInfo`, `AppState`, `InteractionManager`, `DeviceEventEmitter`, `NativeEventEmitter`, `AssetRegistry`, and unused RNW widgets) on `platform === "web"` only (native Android/iOS bundles are untouched). In addition, `lib/web-css-sheet.ts` shims RNW's `createOrderedCSSStyleSheet` on web to skip Firefox/IE vendor-prefixed `:-moz-`/`:-ms-` CSSOM `insertRule` calls on non-Gecko/non-MS engines, avoiding Chromium cold-start `SyntaxError` throws while keeping SSR `getTextContent()` output intact, and `lib/web-entry.ts` replaces `expo-router/entry-classic.js` on client web builds only to break synchronous module initialization into short macrotask slices during hydration. Core routing (`ExpoRoot`, `Navigator`, `Link`, `hooks`, `primitives`) and `TextInput` (needed for M3 nightly report and decision inputs) are intentionally retained. Web fonts load via static CSS `@font-face` (`dist/fonts/*.ttf`) instead of the `expo-font` JS runtime.
- **Risk:** Module paths inside `expo-router/build/*` and `react-native-web/dist/*` are internal implementation paths and may shift across Expo/RNW upgrades.
- **Mitigation:** `scripts/build-web.ts` enforces the `≤ 250 KB` gzipped initial-JS gate and Lighthouse CI enforces `resource-summary:script:size ≤ 256,000` on every CI run, and Playwright exercises every route after bundling. Any SDK upgrade must re-verify `metro.config.js`, `lib/web-css-sheet.ts`, `lib/web-entry.ts`, `npm run build:web`, `npm run test:e2e`, and `npm run test:lhci`.

---

## 3. Content Curation & Source Risks

- **Empty author curation fields:** `one_line` and `orders` in `data/attributes.json` are intentionally empty (`""` / `[]`) until authored by the owner. The UI renders honest plain TODO labels rather than AI filler.
- **Shared seed verses:** `3.35` appears under *Moral Courage* and *Loyalty*; `16.1` appears under *Physical Courage* and *Character*; `16.2` appears under *Human Touch* and *Character*.
- **Besant 4th (1922) Wikisource OCR spelling:** Discourse 8 colophon on DjVu p.135 prints `INDESCTRUCTIBLE`; raw snapshot stays untouched and `scripts/build-gita.ts` corrects it deterministically to `Indestructible` per [`data/ERRATA.md`](data/ERRATA.md) (`ERRATA-001`).
- **Upstream Wikisource drift:** CI now builds offline against committed `sources/raw/` snapshots locked by `data/sources.lock.json`. Live upstream checks run only via manual `workflow_dispatch` (`.github/workflows/upstream-verify.yml`).
