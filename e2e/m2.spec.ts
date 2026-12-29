import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const DEVANAGARI_RE = /[\u0900-\u097F]/;

test.describe("English Bhagavad Gita reader — Chapters, Daily, offline PWA, and accessibility", () => {
  test("hydrates dark English-only Chapters home with ONLY Home, Daily, and GitAsk nav buttons and zero ads", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const requestedUrls: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });
    page.on("request", (req) => {
      requestedUrls.push(req.url());
    });

    await page.clock.install({ time: new Date("2026-12-28T06:30:00Z") });
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: "Chapters" })).toBeVisible();
    await expect(page.getByText("The Despondency of Arjuna")).toBeVisible();
    await expect(page.getByText("New: The Gita in 21 days")).toBeVisible();
    await expect(page.getByText(/Remove Ads/i)).toHaveCount(0);
    await expect(page.getByText(/Other Apps/i)).toHaveCount(0);

    // ONLY Home, Daily, and GitAsk links inside Main navigation
    const mainNav = page.getByRole("navigation", { name: "Main navigation" });
    await expect(mainNav.getByRole("link")).toHaveCount(3);
    await expect(mainNav.getByRole("link", { name: "Home" })).toBeVisible();
    await expect(mainNav.getByRole("link", { name: "Daily" })).toBeVisible();
    await expect(mainNav.getByRole("link", { name: "GitAsk" })).toBeVisible();

    // Zero fetch to /data/gita.json on Home, zero external origin requests
    expect(requestedUrls.filter((u) => u.includes("/data/gita.json"))).toEqual([]);
    expect(
      requestedUrls.filter((u) => u.startsWith("http") && !u.startsWith("http://127.0.0.1:4173"))
    ).toEqual([]);

    // Zero Devanagari anywhere on Home
    const bodyText = await page.locator("body").innerText();
    expect(DEVANAGARI_RE.test(bodyText)).toBe(false);

    // Dismiss promo banner
    await page.getByRole("button", { name: "Dismiss reading plan banner" }).click();
    await expect(page.getByText("New: The Gita in 21 days")).toHaveCount(0);

    // One-tap theme toggle on Home
    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("navigates Chapter 4 speaker groups, whole-chapter toggle, Verse 4.1 reader, floating pill, and progress ring", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator('a[href="/chapters/4"]').click();
    await expect(page).toHaveURL(/\/chapters\/4$/);
    await expect(page.getByText("Krishna said").first()).toBeVisible();
    await expect(page.getByText("Arjuna said").first()).toBeVisible();
    await expect(page.getByText("Verses 1–3")).toBeVisible();

    // Toggle whole chapter English reading
    const toggleBtn = page.getByRole("button", { name: /Whole chapter, English reading/i });
    await toggleBtn.click();
    const activeToggleBtn = page.getByRole("button", { name: /Showing whole chapter/i });
    await expect(activeToggleBtn).toHaveAttribute("aria-pressed", "true");
    await activeToggleBtn.click();
    await expect(toggleBtn).toBeVisible();

    // Open Verse 4.1
    await page.locator('a[href="/verse/4.1"]').first().click();
    await expect(page).toHaveURL(/\/verse\/4\.1$/);
    await expect(page.getByText(/Krishna said · Chapter 4, Verse 1/)).toBeVisible();
    await expect(page.getByText("Word-by-word meaning")).toBeVisible();

    // Confirm zero Devanagari on verse reader
    const verseText = await page.locator("body").innerText();
    expect(DEVANAGARI_RE.test(verseText)).toBe(false);

    // Floating pill actions: Save, Display options (A+ & Light/Dark), Next -> 4.2, Prev -> 4.1
    const saveBtn = page.getByRole("button", { name: "Save verse" });
    await saveBtn.click();
    await expect(saveBtn).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: "Display options" }).click();
    await page.getByRole("button", { name: "A+ large font" }).click();
    await page.getByRole("button", { name: "Light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Dark theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    // Focus mode hides word meanings and sets aria-pressed=true
    const focusBtn = page.getByRole("button", { name: "Focus mode" });
    await focusBtn.click();
    await expect(focusBtn).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("Word-by-word meaning")).toHaveCount(0);
    await focusBtn.click();
    await expect(focusBtn).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByText("Word-by-word meaning")).toBeVisible();

    await page.getByRole("button", { name: "Next verse (4.2)" }).click();
    await expect(page).toHaveURL(/\/verse\/4\.2$/);
    await page.getByRole("button", { name: "Previous verse (4.1)" }).click();
    await expect(page).toHaveURL(/\/verse\/4\.1$/);

    // Return to Chapters -> progress should show 2/42 for Chapter 4
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByText("2/42")).toBeVisible();
    await expect(page.getByText(/Continue reading · Chapter 4, Verse 1/)).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("Daily tab shows Verse of the Day with zero gita.json fetch and 3 working reading plans", async ({
    page,
  }) => {
    const requestedUrls: string[] = [];
    page.on("request", (req) => {
      requestedUrls.push(req.url());
    });

    await page.clock.install({ time: new Date("2026-12-28T06:30:00Z") });
    await page.goto("/daily", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: "Daily" })).toBeVisible();
    await expect(page.getByText(/Verse of the Day · /)).toBeVisible();
    await expect(page.getByRole("link", { name: /Read the meaning/ })).toBeVisible();
    await expect(page.getByText("The Gita in 21 days")).toBeVisible();
    await expect(page.getByText("42 Essential Verses")).toBeVisible();
    await expect(page.getByText("The whole Gita")).toBeVisible();
    expect(requestedUrls.filter((u) => u.includes("/data/gita.json"))).toEqual([]);

    const bodyText = await page.locator("body").innerText();
    expect(DEVANAGARI_RE.test(bodyText)).toBe(false);

    // Start 21-day plan -> routes to verse 1.1
    await page.getByRole("button", { name: "Start", exact: true }).first().click();
    await expect(page).toHaveURL(/\/verse\/1\.1$/);
    await expect(page.getByText(/Dhritarashtra said · Chapter 1, Verse 1/)).toBeVisible();

    // Return to /daily -> plan shows active progress
    await page.goto("/daily", { waitUntil: "networkidle" });
    await expect(page.getByText(/Day 1 of 21 · 1\/63 read/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Continue", exact: true }).first()).toBeVisible();
  });

  test("GitAsk answers questions, direct verse refs, and open-ended prompts locally with zero API calls", async ({
    page,
  }) => {
    const requestedUrls: string[] = [];
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("request", (req) => requestedUrls.push(req.url()));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "GitAsk" }).click();
    await expect(page).toHaveURL(/\/gitask$/);
    await expect(page.getByRole("heading", { name: "GitAsk" })).toBeVisible();

    const input = page.getByLabel("Ask the Bhagavad Gita");
    await input.fill("I am worried about the outcome of my exam");
    await page.getByRole("button", { name: "Ask GitAsk" }).click();

    await expect(page.getByText(/BG 2\.47/).first()).toBeVisible();
    await expect(page.getByText(/Thy business is with the action only/).first()).toBeVisible();
    expect(DEVANAGARI_RE.test(await page.locator("body").innerText())).toBe(false);

    // Toggle bookmark on BG 2.47 directly inside GitAsk reply
    const save247 = page.getByRole("button", { name: "Save BG 2.47" }).first();
    await save247.click();
    await expect(page.getByRole("button", { name: "Remove BG 2.47 from saved" }).first()).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // Direct verse reference lookup
    await input.fill("2.47");
    await page.getByRole("button", { name: "Ask GitAsk" }).click();
    await expect(page.getByText("Bhagavad Gita 2.47")).toBeVisible();

    // Honest foundational fallback for greeting
    await input.fill("hello");
    await page.getByRole("button", { name: "Ask GitAsk" }).click();
    await expect(page.getByText("Foundational Verses")).toBeVisible();

    // Zero external origin requests
    expect(
      requestedUrls.filter((u) => u.startsWith("http") && !u.startsWith("http://127.0.0.1:4173"))
    ).toEqual([]);
    expect(DEVANAGARI_RE.test(await page.locator("body").innerText())).toBe(false);

    // Legacy /sandesh route redirects cleanly to /gitask
    await page.goto("/sandesh", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/gitask$/);

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("supports English Search and Saved Verses bookmark removal", async ({ page }) => {
    await page.goto("/verse/2.47", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Save verse" }).click();

    await page.goto("/saved", { waitUntil: "networkidle" });
    await expect(page.getByRole("link", { name: /BG 2\.47/ })).toBeVisible();
    await page.getByRole("button", { name: "Remove BG 2.47 from saved" }).click();
    await expect(page.getByText(/No verses saved yet/)).toBeVisible();

    await page.goto("/search", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Procrastination & Delaying Action" }).click();
    await expect(page.getByText("BG 3.8", { exact: true })).toBeVisible();
    await expect(page.getByText("BG 2.47", { exact: true }).first()).toBeVisible();
    expect(DEVANAGARI_RE.test(await page.locator("body").innerText())).toBe(false);

    const searchInput = page.getByLabel("Search by verse reference or English word");
    await searchInput.fill("2.47");
    await expect(page.getByText("BG 2.47", { exact: true })).toBeVisible();
    await searchInput.fill("wisdom");
    await expect(page.getByText(/matches shown/)).toBeVisible();
  });

  test("works completely offline after first visit via Service Worker precaching", async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.clock.install({ time: new Date("2026-12-28T06:30:00Z") });
    await page.goto("/", { waitUntil: "networkidle" });

    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    const cacheHasGita = await page.evaluate(async () => {
      const keys = await caches.keys();
      const cacheName = keys.find((k) => k.startsWith("anushasan-"));
      if (!cacheName) return false;
      const cache = await caches.open(cacheName);
      return Boolean(await cache.match("/data/gita.json"));
    });
    expect(cacheHasGita).toBe(true);

    await page.reload({ waitUntil: "networkidle" });
    const hasController = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    expect(hasController).toBe(true);

    await context.setOffline(true);

    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Chapters" })).toBeVisible();

    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Daily" }).click();
    await expect(page.getByText(/Verse of the Day/)).toBeVisible();

    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "GitAsk" }).click();
    await expect(page.getByRole("heading", { name: "GitAsk" })).toBeVisible();
    await page.getByLabel("Ask the Bhagavad Gita").fill("How do I calm a restless mind?");
    await page.getByRole("button", { name: "Ask GitAsk" }).click();
    await expect(page.getByText(/BG 6\./).first()).toBeVisible();

    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Home" }).click();
    await page.locator('a[href="/chapters/2"]').click();
    await page.locator('a[href="/verse/2.47"]').click();
    await expect(page.getByText(/Thy business is with the action only/)).toBeVisible();

    await context.close();
  });

  for (const scheme of ["dark", "light"] as const) {
    test(`axe-core reports 0 serious/critical violations and zero Devanagari (${scheme})`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ colorScheme: scheme });
      const page = await context.newPage();
      await page.clock.install({ time: new Date("2026-12-28T06:30:00Z") });
      if (scheme === "light") {
        await page.addInitScript(() => {
          localStorage.setItem(
            "anushasan.state.v1",
            JSON.stringify({ schemaVersion: 1, settings: { themePreference: "light" } })
          );
          const apply = (): void => {
            document.documentElement.dataset.theme = "light";
          };
          if (document.documentElement) apply();
          document.addEventListener("DOMContentLoaded", apply);
        });
      }

      const routes = ["/", "/daily", "/gitask", "/chapters/4", "/verse/2.47", "/search", "/saved"];
      for (const route of routes) {
        await page.goto(route, { waitUntil: "networkidle" });
        const text = await page.locator("body").innerText();
        expect(DEVANAGARI_RE.test(text), `Unexpected Devanagari on ${route}`).toBe(false);

        const results = await new AxeBuilder({ page }).analyze();
        const seriousOrCritical = results.violations.filter(
          (v) => v.impact === "serious" || v.impact === "critical"
        );
        console.log(
          `axe [${scheme}] ${route}: total=${results.violations.length}, serious_or_critical=${seriousOrCritical.length}`
        );
        expect(
          seriousOrCritical,
          `Violations on ${route} (${scheme}): ${seriousOrCritical.map((v) => `${v.id}: ${v.help}`).join("; ")}`
        ).toEqual([]);
      }
      await context.close();
    });
  }
});
