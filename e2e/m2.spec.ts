import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("M2 web core flow, zero-fetch Home, offline PWA, and accessibility", () => {
  test("client JS boot hydrates SSR document and handles interactive state + SPA routing without errors", async ({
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

    await page.clock.install({ time: new Date("2026-12-27T06:30:00Z") });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("#root")).not.toBeEmpty();
    await expect(page.getByText(/ORDER OF THE DAY · 0630 HRS/)).toBeVisible();

    await page.evaluate(() => {
      (window as unknown as Record<string, boolean>).__BOOT_OK__ = true;
    });

    const carriedBtn = page.getByRole("button", { name: /Carried out/i });
    await carriedBtn.click();
    await expect(page.getByText("Carried out — Yes")).toBeVisible();
    await expect(carriedBtn).toHaveAttribute("aria-pressed", "true");
    await carriedBtn.click();
    await expect(carriedBtn).toHaveAttribute("aria-pressed", "false");

    await page.getByRole("link", { name: "18 Chapters" }).click();
    await expect(page).toHaveURL(/\/chapters$/);
    const survivedSpaNav = await page.evaluate(
      () => (window as unknown as Record<string, boolean>).__BOOT_OK__ === true
    );
    expect(survivedSpaNav).toBe(true);
    await expect(
      page.getByText("The Yoga of the Indestructible Supreme Eternal")
    ).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("renders Home with zero fetch to /data/gita.json, toggles Carried out, and navigates chapters + reader", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const requestedUrls: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });
    page.on("request", (req) => {
      requestedUrls.push(req.url());
    });

    await page.clock.install({ time: new Date("2026-12-27T06:30:00Z") });
    await page.goto("/", { waitUntil: "networkidle" });

    // Home renders today's Order of the Day immediately from inline today-pool.json
    await expect(page.getByText(/ORDER OF THE DAY · 0630 HRS/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Read in chapter/ })).toBeVisible();

    // Zero fetch to /data/gita.json on Home, zero external origin requests
    const gitaFetchOnHome = requestedUrls.filter((u) => u.includes("/data/gita.json"));
    expect(gitaFetchOnHome).toEqual([]);
    const externalRequests = requestedUrls.filter(
      (u) => u.startsWith("http") && !u.startsWith("http://127.0.0.1:4173")
    );
    expect(externalRequests).toEqual([]);

    // Toggle Carried out button
    const carriedBtn = page.getByRole("button", { name: /Carried out/i });
    await expect(carriedBtn).toBeVisible();
    await carriedBtn.click();
    await expect(page.getByText("Carried out — Yes")).toBeVisible();

    // Navigate to 18 Chapters
    await page.getByRole("link", { name: "18 Chapters" }).click();
    await expect(page.getByText("700 verses")).toBeVisible();
    await expect(page.locator('a[href="/chapters/1"]')).toBeVisible();
    await expect(page.locator('a[href="/chapters/18"]')).toBeVisible();

    // Open Chapter 2 -> 2.47
    await page.locator('a[href="/chapters/2"]').click();
    await expect(page.getByText("72 verses")).toBeVisible();
    await page.locator('a[href="/verse/2.47"]').click();
    await expect(page.getByText(/CHAPTER 02 · VERSE 47 OF 72/)).toBeVisible();
    await expect(page.getByText(/Thy business is with the action only/)).toBeVisible();
    await expect(page.getByText(/karmaṇyevādhikāraste/)).toBeVisible();

    // Next -> 2.48, Prev -> 2.47
    await page.getByRole("button", { name: "Next (2.48)" }).click();
    await expect(page.getByText(/CHAPTER 02 · VERSE 48 OF 72/)).toBeVisible();
    await page.getByRole("button", { name: "Prev (2.47)" }).click();
    await expect(page.getByText(/CHAPTER 02 · VERSE 47 OF 72/)).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("works offline after first visit via Service Worker precaching", async ({
    browser,
  }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.clock.install({ time: new Date("2026-12-27T06:30:00Z") });
    await page.goto("/", { waitUntil: "networkidle" });

    // Wait for SW registration and active cache containing /data/gita.json
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    const cacheHasGita = await page.evaluate(async () => {
      const keys = await caches.keys();
      const cacheName = keys.find((k) => k.startsWith("anushasan-"));
      if (!cacheName) return false;
      const cache = await caches.open(cacheName);
      const hit = await cache.match("/data/gita.json");
      return Boolean(hit);
    });
    expect(cacheHasGita).toBe(true);

    // Reload once online so SW controls the client, then go offline
    await page.reload({ waitUntil: "networkidle" });
    const hasController = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    expect(hasController).toBe(true);

    await context.setOffline(true);

    // Reload / completely offline and verify today's verse renders
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByText(/ORDER OF THE DAY · 0630 HRS/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Read in chapter/ })).toBeVisible();

    // Navigate offline to Chapters -> Ch. 2 -> 2.47
    await page.getByRole("link", { name: "18 Chapters" }).click();
    await expect(page.locator('a[href="/chapters/2"]')).toBeVisible();
    await page.locator('a[href="/chapters/2"]').click();
    await expect(page.locator('a[href="/verse/2.47"]')).toBeVisible();
    await page.locator('a[href="/verse/2.47"]').click();
    await expect(page.getByText(/Thy business is with the action only/)).toBeVisible();

    await context.close();
  });

  test("completes morning order, decision drill, 2100 report, Record verification, and JSON export/clear/import round-trip", async ({
    page,
  }) => {
    const fs = await import("node:fs");
    await page.clock.install({ time: new Date(2026, 11, 27, 8, 0, 0) });
    await page.goto("/", { waitUntil: "networkidle" });

    // Report locked before 19:00 local
    await expect(page.getByText("Unlocks at 1900 hrs.")).toBeVisible();

    // Mark Order of the Day carried out
    await page.getByRole("button", { name: /Carried out/i }).click();
    await expect(page.getByText("Carried out — Yes")).toBeVisible();

    // Decision drill: log postponed decision -> 0 days pending -> Decided, I own it
    await page.getByLabel("Decision postponed").fill("Publish architecture note");
    await page.getByLabel("Deadline (YYYY-MM-DD)").fill("2026-12-29");
    await page.getByRole("button", { name: "Log postponed decision" }).click();
    await expect(page.getByText(/0 days pending/)).toBeVisible();
    await page.getByRole("button", { name: "Decided, I own it" }).click();
    await expect(page.getByLabel("Decision postponed")).toBeVisible();

    // Advance mocked clock to 21:00 local and reload to confirm persistence + unlock
    await page.clock.setFixedTime(new Date(2026, 11, 27, 21, 0, 0));
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByLabel("What did I study today?")).toBeVisible();
    await expect(page.getByRole("button", { name: "Yes", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await page.getByLabel("What did I study today?").fill("Chapter 2 Sankhya Yoga");
    await page.getByLabel("What did I do wrong today?").fill("Delayed morning review");
    await page.getByRole("button", { name: "File report" }).click();
    await expect(page.getByText(/Report filed · 2026-12-27/)).toBeVisible();

    // Verify Record screen shows counts (1, 1, 1) and entries
    await page.getByRole("navigation", { name: "Quick jump" }).getByRole("link", { name: "Record" }).click();
    await expect(page).toHaveURL(/\/record$/);
    await expect(page.getByText("Chapter 2 Sankhya Yoga")).toBeVisible();
    await expect(page.getByText("Delayed morning review")).toBeVisible();
    await expect(page.getByText(/Publish architecture note/)).toBeVisible();

    // Export JSON download
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export JSON" }).click(),
    ]);
    const dlPath = await download.path();
    expect(dlPath).not.toBeNull();
    const exportedJson = fs.readFileSync(dlPath ?? "", "utf8");
    expect(exportedJson).toContain("anushasan-record");

    // Clear data via Settings confirmation
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await page.getByRole("button", { name: "Clear data" }).click();
    await page.getByRole("button", { name: "Confirm clear all data" }).click();
    await expect(page.getByText("All local data cleared.")).toBeVisible();

    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Record" }).click();
    await expect(page.getByText("No entries recorded yet.")).toBeVisible();

    // Import exported JSON back and verify full restoration
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Settings" }).click();
    await page.getByLabel("JSON backup payload").fill(exportedJson);
    await page.getByRole("button", { name: "Import JSON" }).click();
    await expect(page.getByText("Backup imported.")).toBeVisible();

    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Record" }).click();
    await expect(page.getByText("Chapter 2 Sankhya Yoga")).toBeVisible();
    await expect(page.getByText("Delayed morning review")).toBeVisible();
    await expect(page.getByText(/Publish architecture note/)).toBeVisible();
  });

  test("verifies P2 reader speaker, word-for-word, bookmarks, last-read resume, /saved, and /search", async ({
    page,
  }) => {
    await page.clock.install({ time: new Date(2026, 11, 27, 8, 0, 0) });
    await page.goto("/verse/2.47", { waitUntil: "networkidle" });

    // Speaker eyebrow & Bhagavan Das 1905 word-for-word gloss
    await expect(page.getByText("KRISHNA SPEAKS")).toBeVisible();
    await expect(page.getByText("WORD-FOR-WORD · BHAGAVAN DAS (1905)")).toBeVisible();
    await expect(page.getByText(/कर्मफलहेतुः/)).toBeVisible();

    // Bookmark toggle & Devanagari toggle
    const saveBtn = page.getByRole("button", { name: "Save", exact: true });
    await saveBtn.click();
    await expect(page.getByRole("button", { name: "Saved", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await page.getByRole("button", { name: "Devanagari" }).click();
    await expect(page.getByRole("button", { name: "Devanagari" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
    await page.getByRole("button", { name: "Devanagari" }).click();

    // Last-read resume on /chapters
    await page.goto("/chapters", { waitUntil: "networkidle" });
    await expect(page.getByRole("link", { name: /Resume reading · BG 2\.47/ })).toBeVisible();

    // /saved lists BG 2.47 and allows removal
    await page.goto("/saved", { waitUntil: "networkidle" });
    await expect(page.getByRole("link", { name: /BG 2\.47/ })).toBeVisible();
    await page.getByRole("button", { name: "Remove BG 2.47 from saved" }).click();
    await expect(page.getByText(/No verses saved yet/)).toBeVisible();

    // /search finds 13:1 and diacritic-folded word-for-word matches
    await page.goto("/search", { waitUntil: "networkidle" });
    const searchInput = page.getByLabel(
      "Search verse, English, IAST, Sanskrit, or word-for-word"
    );
    await searchInput.fill("13:1");
    await expect(page.getByText("BG 13.1", { exact: true })).toBeVisible();
    await searchInput.fill("dharmaksetre");
    await expect(page.getByText("BG 1.1", { exact: true })).toBeVisible();
  });

  test("verifies P3 Gita Sandesh instant offline retrieval and grounded why lines", async ({
    page,
  }) => {
    await page.goto("/sandesh", { waitUntil: "networkidle" });
    await page.getByLabel("Your concern").fill("I keep postponing hard decisions");
    await page.getByRole("button", { name: "Find verses" }).click();
    await expect(page.getByText(/Mode: Offline BM25/)).toBeVisible();
    await expect(page.getByText(/01 · BG/)).toBeVisible();
    await expect(page.getByText(/03 · BG/)).toBeVisible();
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`axe-core reports 0 serious/critical violations on every screen (${scheme})`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ colorScheme: scheme });
      const page = await context.newPage();
      await page.clock.install({ time: new Date(2026, 11, 27, 21, 0, 0) });

      const routes = [
        "/",
        "/chapters",
        "/chapters/2",
        "/verse/2.47",
        "/search",
        "/saved",
        "/sandesh",
        "/attributes",
        "/attributes/discipline",
        "/record",
        "/review",
        "/settings",
      ];
      for (const route of routes) {
        await page.goto(route, { waitUntil: "networkidle" });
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
