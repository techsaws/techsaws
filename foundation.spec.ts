import { test, expect } from "@playwright/test";
import { dictionaries, locales } from "./lib/i18n";

test("theme controls work and preferences survive reload", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("banner").getByRole("link")).toHaveCSS(
    "color",
    "rgb(255, 255, 255)",
  );
  await page.screenshot({ path: "/tmp/techsaws-dark.png", fullPage: true });
  await page.getByRole("button", { name: dictionaries.en.light }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
  await expect(page.getByRole("banner").getByRole("link")).toHaveCSS(
    "color",
    "rgb(0, 0, 0)",
  );
  await page.evaluate(async () => {
    await Promise.all(
      document
        .getAnimations()
        .map((animation) => animation.finished.catch(() => {})),
    );
  });
  await page.screenshot({ path: "/tmp/techsaws-light.png", fullPage: true });
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  expect(errors).toEqual([]);
});

test("all languages render, persist, and fit mobile and desktop", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  for (const locale of locales) {
    await page.locator("select").selectOption(locale.code);
    await expect(page.locator("html")).toHaveAttribute("lang", locale.lang);
    await expect(page.locator("html")).toHaveAttribute("dir", locale.dir);
    await expect(page.getByRole("combobox")).toHaveAccessibleName(
      dictionaries[locale.code].language,
    );
    for (const width of [320, 360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      if (locale.code === "ar" && width === 360)
        await page.screenshot({
          path: "/tmp/techsaws-rtl-mobile.png",
          fullPage: true,
        });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  }
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "de-DE");
  expect(errors).toEqual([]);
});

test("reduced motion keeps content available and scrolling native", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: dictionaries.en.skip }),
  ).toBeFocused();
  await page.getByRole("button", { name: dictionaries.en.light }).click();
  await expect(page.locator("html")).toHaveClass(/light/);
});

test("hero crossfades stay synchronized through the green-to-yellow seam", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await expect(page.locator("[data-hero]")).toHaveAttribute(
    "data-ready",
    "true",
  );
  await expect(page.locator("[data-project-button]")).toHaveCount(7);
  const weights = () =>
    page
      .locator("[data-hero-model]")
      .evaluateAll((elements) =>
        elements.map((element) => Number(getComputedStyle(element).opacity)),
      );
  for (const expected of [1, 2, 0]) {
    await page.clock.runFor(13000);
    const model = await weights();
    expect(model[expected]).toBeGreaterThan(0.98);
    const glow = await page
      .locator("[data-hero-glow]")
      .evaluateAll((elements) =>
        elements.map((element) => Number(getComputedStyle(element).opacity)),
      );
    expect(glow).toEqual(model);
    expect(model.reduce((total, value) => total + value, 0)).toBeCloseTo(1, 4);
  }
  await page.clock.runFor(11500);
  const blend = await weights();
  expect(blend[0]).toBeGreaterThan(0);
  expect(blend[1]).toBeGreaterThan(0);
  expect(blend.reduce((total, value) => total + value, 0)).toBeCloseTo(1, 4);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.clock.runFor(32);
  const hidden = await weights();
  await page.clock.runFor(2000);
  expect(await weights()).toEqual(hidden);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.clock.runFor(200);
  expect(await weights()).not.toEqual(hidden);
  await page.locator("[data-hero]").evaluate((element) => {
    element.style.marginTop = "200vh";
  });
  // Let IntersectionObserver deliver the offscreen entry before advancing the clock.
  await page.waitForTimeout(100);
  const offscreen = await weights();
  await page.clock.runFor(2000);
  expect(await weights()).toEqual(offscreen);
});

test("hero fits each viewport and keeps theme blue unchanged", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('[data-hero-model="0"] img')).toBeVisible();
  await page.waitForFunction(() =>
    Array.from(
      document.querySelectorAll<HTMLImageElement>("[data-hero-model] img"),
    ).every((image) => image.complete && image.naturalWidth > 0),
  );
  for (const [width, height] of [
    [320, 700],
    [375, 800],
    [430, 900],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
    [3840, 2160],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() =>
      Array.from(
        document.querySelectorAll<HTMLImageElement>("[data-hero-model] img"),
      ).every((image) => image.complete && image.naturalWidth > 0),
    );
    await expect(page.locator('[data-hero-model="0"]')).toHaveCSS(
      "opacity",
      "1",
    );
    const geometry = await page.locator("[data-hero]").evaluate((hero) => {
      const bounds = hero.getBoundingClientRect();
      const frame = hero
        .querySelector("[data-hero-model]")!
        .getBoundingClientRect();
      return {
        hero: { height: bounds.height, bottom: bounds.bottom },
        frame: {
          height: frame.height,
          bottom: frame.bottom,
          left: frame.left,
          right: frame.right,
        },
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    expect(geometry.overflow).toBe(false);
    expect(geometry.hero.height).toBeCloseTo(
      width >= 768
        ? Math.max(576, height)
        : Math.max(512, Math.min(height, width * 1.035 + 192)),
      1,
    );
    await expect(page.getByRole("banner")).toHaveCSS("position", "fixed");
    await expect(page.getByRole("banner")).toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
    expect(geometry.frame.left).toBeGreaterThanOrEqual(0);
    expect(geometry.frame.right).toBeLessThanOrEqual(width);
    expect(Math.abs(geometry.frame.bottom - geometry.hero.bottom)).toBeLessThan(
      1,
    );
    if (width >= 1440)
      expect(geometry.frame.height / geometry.hero.height).toBeCloseTo(
        Math.min(0.86, (geometry.hero.height - 112) / geometry.hero.height),
        2,
      );
    await page.screenshot({
      path: `/tmp/techsaws-model-${width}.png`,
      fullPage: true,
    });
  }
  const primary = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--primary")
        .trim(),
    );
  const initialPrimary = await primary();
  await page.getByRole("button", { name: dictionaries.en.light }).click();
  expect(await primary()).toBe(initialPrimary);
  await page.screenshot({
    path: "/tmp/techsaws-model-light.png",
    fullPage: true,
  });
  await expect(page.locator("[data-project-button]")).toHaveCount(7);
  await expect(page.locator('[data-hero-model="0"]')).toHaveCSS("opacity", "1");
  await expect(page.locator('[data-hero-model="1"]')).toHaveCSS("opacity", "0");
});

test("hero retains yellow when another model fails to load", async ({
  page,
}) => {
  await page.route("**/_next/image?*", (route) =>
    route.request().url().includes("t-model-red")
      ? route.abort()
      : route.continue(),
  );
  await page.goto("/");
  await page.waitForFunction(() => {
    const image = document.querySelector<HTMLImageElement>(
      '[data-hero-model="0"] img',
    );
    return image?.complete && image.naturalWidth > 0;
  });
  await expect(page.locator('[data-hero-model="0"]')).toHaveCSS("opacity", "1");
  await expect(page.locator("[data-project-button]")).toHaveCount(7);
});

test("portfolio placeholders move behind the model and respect reduced motion", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page.locator("[data-portfolio-card]");
  await expect(cards).toHaveCount(7);
  const transform = await cards
    .nth(2)
    .evaluate((element) => getComputedStyle(element).transform);
  await expect
    .poll(() =>
      cards.nth(2).evaluate((element) => getComputedStyle(element).transform),
    )
    .not.toBe(transform);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator('[data-hero-model="0"]')).toHaveCSS("opacity", "1");
  // Allow the preference event to settle, then verify no GSAP transform updates.
  await page.waitForTimeout(100);
  const still = await cards
    .nth(2)
    .evaluate((element) => getComputedStyle(element).transform);
  await page.waitForTimeout(250);
  expect(
    await cards
      .nth(2)
      .evaluate((element) => getComputedStyle(element).transform),
  ).toBe(still);
});

test("orbital focus, keyboard navigation and dismissal keep the model separate", async ({
  page,
}) => {
  await page.goto("/");
  const region = page.getByRole("region", { name: dictionaries.en.portfolio });
  const project = page.locator('[data-project-button="1"]');
  await project.focus();
  await expect(region).toHaveAttribute("data-orbit-mode", "focused");
  await expect(project).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("[data-model-visual]")).toHaveCSS(
    "filter",
    "blur(7px)",
  );
  await expect(project.locator("..")).toHaveCSS("filter", "none");
  await page.screenshot({
    path: "/tmp/techsaws-orbit-focused.png",
    fullPage: true,
  });
  const matrix = await project
    .locator("..")
    .evaluate((element) => getComputedStyle(element).transform);
  expect(matrix).toContain("matrix3d");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-project-button="2"]')).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(region).toHaveAttribute("data-orbit-mode", "idle");
  await expect(page.locator("[data-model-visual]")).toHaveCSS(
    "filter",
    "blur(0px)",
  );
  await expect(page.locator('[data-project-button="2"]')).toBeFocused();
  const mark = await page.locator("[data-brand-mark]").evaluate((element) => {
    return {
      mark: parseFloat(getComputedStyle(element).fontSize),
      word: parseFloat(getComputedStyle(element.parentElement!).fontSize),
    };
  });
  expect(mark.mark / mark.word).toBeCloseTo(0.4, 2);
});

test("desktop dragging rotates without opening a project", async ({ page }) => {
  await page.goto("/");
  const region = page.getByRole("region", { name: dictionaries.en.portfolio });
  const before = await page
    .locator("[data-portfolio-card]")
    .first()
    .evaluate((element) => getComputedStyle(element).transform);
  await page.mouse.move(180, 650);
  await page.mouse.down();
  await page.mouse.move(400, 650, { steps: 10 });
  await page.mouse.up();
  await expect(region).toHaveAttribute("data-orbit-mode", "idle");
  await expect(
    page.locator('[data-project-button][aria-expanded="true"]'),
  ).toHaveCount(0);
  expect(
    await page
      .locator("[data-portfolio-card]")
      .first()
      .evaluate((element) => getComputedStyle(element).transform),
  ).not.toBe(before);
});

test("touch focus fits narrow screens and tap outside closes it", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto(process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000");
  const project = page.locator('[data-project-button="6"]');
  await project.tap();
  await expect(
    page.getByRole("region", { name: dictionaries.en.portfolio }),
  ).toHaveAttribute("data-orbit-mode", "focused");
  const box = await project.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(15);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  expect(box!.y).toBeGreaterThan(88);
  await page.screenshot({
    path: "/tmp/techsaws-orbit-mobile-focus.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: dictionaries.en.closeProject }).tap();
  await expect(
    page.getByRole("region", { name: dictionaries.en.portfolio }),
  ).toHaveAttribute("data-orbit-mode", "idle");
  await context.close();
});
