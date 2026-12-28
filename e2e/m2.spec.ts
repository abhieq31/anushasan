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

  for (const scheme of ["light", "dark"] as const) {
    test(`axe-core reports 0 serious/critical violations on every M2 screen (${scheme})`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ colorScheme: scheme });
      const page = await context.newPage();
      await page.clock.install({ time: new Date("2026-12-27T06:30:00Z") });

      const routes = ["/", "/chapters", "/chapters/2", "/verse/2.47"];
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
