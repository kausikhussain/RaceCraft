import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const QA_DIR = path.join(process.cwd(), ".playwright-qa");
fs.mkdirSync(QA_DIR, { recursive: true });

async function waitForPreloader(page: import("@playwright/test").Page) {
  await page.waitForSelector(".preloader", { state: "detached", timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(300);
}

async function expectImageLoaded(locator: import("@playwright/test").Locator) {
  await expect(locator).toBeAttached({ timeout: 10_000 });
  await expect(locator).toBeVisible({ timeout: 10_000 });
  await expect(async () => {
    const ok = await locator.evaluate((el) => {
      const img = el as HTMLImageElement;
      return img.complete && img.naturalWidth > 0;
    });
    expect(ok).toBe(true);
  }).toPass({ timeout: 8000 });
}

test.describe("KTM Bikeville — Complete Transformed Experience Verification", () => {
  test("1. Homepage sections, real imagery, 3D pavilion, cart persistence & 0 runtime errors", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`PAGEERROR: ${e.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`CONSOLE: ${msg.text()}`);
    });
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("/api/enquiries")) {
        errors.push(`HTTP ${res.status()}: ${res.url()}`);
      }
    });

    await page.goto("/");
    await waitForPreloader(page);

    const projectSlug = testInfo.project.name.replace(/[^a-z0-9-]/gi, "-");
    const isDesktop = testInfo.project.name.includes("desktop");
    const captureSet = isDesktop || testInfo.project.name === "chromium-mobile";

    // 1. Hero
    await expect(page.locator("#home h1")).toBeVisible();
    await expectImageLoaded(page.locator("#home .ktm-hero-img").first());
    if (captureSet) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-01-hero.png`) });
    }

    // 2. Showroom Floor & Product Inspector (#bikes)
    await page.locator("#bikes").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1400);
    await expect(page.locator("#bikes")).toBeVisible();
    if (captureSet) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-02-showroom.png`) });
    }

    if (isDesktop) {
      const firstBikeBtn = page.locator(".ktm-showroom-bike-btn").first();
      if (await firstBikeBtn.isVisible().catch(() => false)) {
        await firstBikeBtn.click();
      } else {
        await page.goto("/?bike=rc-390#bikes");
        await waitForPreloader(page);
      }

      const panel = page.locator(".ktm-config-panel");
      await expect(panel).toBeVisible();
      await page.waitForTimeout(650);

      // Switch between verified gallery photos (no fake shader tint) and ambient showroom lighting
      const photoButtons = panel.locator("[role='radiogroup'] button");
      if ((await photoButtons.count()) >= 2) {
        await photoButtons.nth(1).click();
      }
      await panel.getByRole("radio", { name: "Amber Showroom Accent" }).click();
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-03-inspector.png`) });

      // Save to Garage and close
      await panel.getByRole("button", { name: "Save to Garage" }).click();
      await expect(panel.locator(".ktm-config-feedback")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();
    }

    // 3. Dark Matte-Obsidian Exhibition Pavilion (#riders)
    await page.locator("#riders").scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await expect(page.locator("#riders")).toBeVisible();
    if (captureSet) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-04-exhibition.png`) });
    }

    // 4. Category Doors (#types) with genuine motorcycle photography
    await page.locator("#types").scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await expect(page.locator("#types")).toBeVisible();
    await expectImageLoaded(page.locator("#types .ktm-door[data-open='true'] .ktm-door-real-img"));
    const openNakedBtn = page.getByRole("button", { name: "Open Naked category" });
    if (await openNakedBtn.isVisible().catch(() => false)) {
      await openNakedBtn.click();
      await page.waitForTimeout(300);
      await expectImageLoaded(page.locator("#types .ktm-door[data-open='true'] .ktm-door-real-img"));
    }
    if (captureSet) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-05-categories.png`) });
    }

    // 5. Engineering Architecture Editorial Section (#engineering)
    await page.locator("#engineering").scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await expect(page.locator("#engineering")).toContainText(/ENGINEERED IN MATTIGHOFEN/i);
    await expectImageLoaded(page.locator("#engineering .ktm-eng-photo"));
    const engTabs = page.locator("#engineering [role='tab']");
    await expect(engTabs).toHaveCount(4);
    await engTabs.nth(1).click();
    await page.waitForTimeout(250);
    await expectImageLoaded(page.locator("#engineering .ktm-eng-photo"));
    if (captureSet) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-06-engineering.png`) });
    }

    // 6. Motorsport & Factory Archives (#blogs) + Archive Lightbox
    await page.locator("#blogs").scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await expect(page.locator("#blogs")).toBeVisible();
    if (captureSet) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-07-archives.png`) });
    }
    if (isDesktop) {
      const centerCard = page.locator("#blogs .ktm-reel-card[data-center='true']");
      await centerCard.click();
      const viewer = page.locator(".ktm-reel-viewer");
      await expect(viewer).toBeVisible();
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-08-archive-viewer.png`) });
      await page.keyboard.press("Escape");
      await expect(viewer).toBeHidden();
    }

    // 7. Exchange Split (#trade) & Footer with real 350 EXC-F cutout (#contact)
    await page.locator("#trade").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(page.locator("#trade")).toBeVisible();
    if (isDesktop) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-09-trade.png`) });
    }

    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await expectImageLoaded(page.locator("#contact .ktm-footer-rc-wrap img"));
    if (captureSet) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-10-footer.png`) });
    }

    // Verify Cart persisted across navigation and reload on desktop (avoids third WebGL teardown race)
    if (isDesktop) {
      await page.goto("/pricing");
      await page.reload();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      await page.getByRole("button", { name: /Open garage cart/i }).click();
      await expect(page.locator(".ktm-cart-drawer")).toBeVisible();
      await expect(page.locator(".ktm-cart-item")).toHaveCount(1);
      await page.keyboard.press("Escape");
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);

    // Release remaining context cleanly
    await page.goto("about:blank");
    await page.waitForTimeout(200);
  });

  test("2. Multi-page catalog, real photo gallery dossier, compare, pricing, dealers & legal", async ({
    page,
  }, testInfo) => {
    const projectSlug = testInfo.project.name.replace(/[^a-z0-9-]/gi, "-");

    // Catalogue (/models): 8 uniquely photographed cards + 7 spec-reference rows
    await page.goto("/models");
    await expect(page.locator("h1")).toContainText(/KTM INDIA MOTORCYCLES/i);
    await expect(page.locator(".ktm-cat-card")).toHaveCount(8);
    await expect(page.locator(".ktm-cat-ref-table tbody tr")).toHaveCount(7);
    await expectImageLoaded(page.locator(".ktm-cat-media img").first());

    await page.getByRole("button", { name: /Supersport/i }).click();
    await expect(page.locator(".ktm-cat-card")).toHaveCount(2);
    await page.getByRole("button", { name: /All Photographed/i }).click();
    await expect(page.locator(".ktm-cat-card")).toHaveCount(8);

    await page.getByPlaceholder(/Search model/i).fill("350 EXC-F");
    await expect(page.locator(".ktm-cat-card")).toHaveCount(1);
    await expect(page.locator(".ktm-cat-card").first()).toContainText("Not published");
    await page.getByPlaceholder(/Search model/i).fill("");
    if (projectSlug.includes("chromium")) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-11-models.png`) });
    }

    // Individual Model Page (/models/rc-390 & /models/350-exc-f)
    await page.goto("/models/rc-390");
    await expect(page.locator("h1")).toContainText("KTM RC 390");
    await expect(page.locator("text=₹3,33,395")).toBeVisible();
    await expectImageLoaded(page.locator(".ktm-detail-main-img"));
    await page.getByRole("button", { name: /Zoom Detail/i }).click();
    const zoomStage = page.locator(".ktm-detail-photo-stage.is-zoomed");
    await expect(zoomStage).toBeVisible();
    const box = await zoomStage.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.35);
    }
    await page.getByRole("button", { name: "Full View" }).click();
    await expect(page.locator(".ktm-detail-lightbox")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".ktm-detail-lightbox")).toBeHidden();
    if (projectSlug.includes("chromium")) {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-12-detail-rc390.png`) });
    }

    await page.goto("/models/350-exc-f");
    await expect(page.locator("text=Not published (competition trim)").first()).toBeVisible();
    await expect(page.locator(".ktm-detail-recent")).toContainText("RC 390");

    // Verify Recently Inspected ribbon persists back onto /models
    await page.goto("/models");
    await expect(page.locator(".ktm-cat-recent-chip").first()).toBeVisible();

    // Comparison (/compare) & specification group tabs
    await page.goto("/compare?left=rc-390&right=350-exc-f");
    await expect(page.locator("h1")).toContainText("COMPARE KTM MODELS");
    await expect(page.locator(".ktm-cmp-table")).toContainText("Not published");
    await page.getByRole("button", { name: "Engine & Gearbox" }).click();
    await expect(page.locator(".ktm-cmp-table tbody tr")).toHaveCount(5);
    await page.getByRole("button", { name: "All Specifications" }).click();
    if (projectSlug === "chromium-desktop") {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-13-compare.png`) });
    }

    // Pricing (/pricing)
    await page.goto("/pricing");
    await expect(page.locator("h1")).toContainText("ON-ROAD PRICE GUIDE");
    await expect(page.locator("text=Quoted by authorized dealer")).toBeVisible();
    if (projectSlug === "chromium-desktop") {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-14-pricing.png`) });
    }

    // Editorial Archive Magazine (/archives & /archives/rc16-factory-paddock)
    await page.goto("/archives");
    await expect(page.locator("h1")).toContainText(/RACING & ENGINEERING ARCHIVES/i);
    await expect(page.locator(".ktm-arch-card")).toHaveCount(6);
    if (projectSlug === "chromium-desktop") {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-16-archives.png`) });
    }

    await page.goto("/archives/rc16-factory-paddock");
    await expect(page.locator("h1")).toContainText(/Red Bull KTM RC16 Paddock Preparation/i);
    await expectImageLoaded(page.locator(".ktm-art-figure img"));
    if (projectSlug === "chromium-desktop") {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-17-article.png`) });
    }

    // Editorial & Legal Routes (/dealers, /ownership, /experiences, /legal)
    for (const route of ["/dealers", "/ownership", "/experiences", "/legal"]) {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
    }
    await expect(page.locator("table tbody tr")).toHaveCount(27);
    if (projectSlug === "chromium-desktop") {
      await page.screenshot({ path: path.join(QA_DIR, `${projectSlug}-15-legal.png`) });
    }
  });

  test("3. Enquiry Modal & API Zod validation + honest 503 unconfigured behavior", async ({
    page,
    request,
  }) => {
    const badRes = await request.post("/api/enquiries", {
      data: { kind: "test-ride", name: "A", email: "bad", phone: "12", consent: false },
    });
    expect(badRes.status()).toBe(400);

    await page.goto("/pricing");
    await page.getByRole("button", { name: /Request Bengaluru Quote/i }).click();
    const modal = page.getByRole("dialog");
    await expect(modal).toBeVisible();
    await modal.getByLabel("Full name").fill("Aarav Tester");
    await modal.getByLabel("Email").fill("aarav@example.com");
    await modal.getByLabel("Phone number").fill("+91 98450 12345");
    await modal.getByRole("checkbox").check();
    await modal.getByRole("button", { name: "Submit enquiry" }).click();
    await expect(modal.locator(".ktm-form-status--error")).toContainText("not configured");
  });

  test("4. WebGL Fallback, 6-Viewport Overflow Matrix & WCAG 2.2 AA Axe Scan", async ({
    browser,
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "chromium-desktop", "Matrix & fallback run once on Chromium");

    // A. WebGL Unavailable Fallback Check in isolated browser context
    const fallbackCtx = await browser.newContext();
    const fallbackPage = await fallbackCtx.newPage();
    await fallbackPage.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
          return null;
        }
        return orig.apply(this, [type, ...args] as never);
      } as typeof orig;
    });
    await fallbackPage.goto("/");
    await waitForPreloader(fallbackPage);
    await fallbackPage.locator("#bikes").scrollIntoViewIfNeeded();
    await fallbackPage.waitForTimeout(450);
    await expect(fallbackPage.locator(".ktm-showroom-fallback")).toBeVisible();
    await expect(fallbackPage.locator(".ktm-fallback-bike-card")).toHaveCount(5);
    await fallbackCtx.close();

    // B. 6-Viewport Overflow Matrix
    const viewports = [
      { width: 320, height: 568 },
      { width: 390, height: 844 },
      { width: 667, height: 375 },
      { width: 768, height: 1024 },
      { width: 1280, height: 720 },
      { width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const route of ["/", "/models", "/compare", "/pricing", "/archives", "/legal"]) {
        await page.goto(route);
        if (route === "/") await waitForPreloader(page);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        expect(overflow, `Overflow on ${route} at ${vp.width}x${vp.height}`).toBeLessThanOrEqual(2);
      }
    }

    // C. WCAG 2.2 AA Axe Scan
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const route of [
      "/",
      "/models",
      "/models/rc-390",
      "/compare",
      "/pricing",
      "/archives",
      "/archives/rc16-factory-paddock",
      "/dealers",
      "/legal",
    ]) {
      await page.goto(route);
      if (route === "/") await waitForPreloader(page);
      const results = await new AxeBuilder({ page: page as never })
        .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
        .analyze();
      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );
      expect(
        seriousOrCritical,
        `WCAG violations on ${route}: ${JSON.stringify(seriousOrCritical.map((v) => v.id))}`
      ).toEqual([]);
    }
  });
});
