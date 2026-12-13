import { expect, test } from "../support/fixtures";

const theme = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.dataset.theme ?? "");
const bodyBg = (page: import("@playwright/test").Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe("theme toggle", () => {
  test("switches from the system light theme to dark, and the colours change", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const lightBg = await bodyBg(page);

    await page.getByRole("button", { name: "Toggle light and dark color theme" }).click();
    expect(await theme(page)).toBe("dark");
    await expect.poll(() => bodyBg(page)).not.toBe(lightBg);
  });

  test("starts from the system dark theme, so the first click goes to light", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await page.getByRole("button", { name: "Toggle light and dark color theme" }).click();
    expect(await theme(page)).toBe("light");
  });

  test("remembers the choice after a reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.getByRole("button", { name: "Toggle light and dark color theme" }).click();
    await page.reload();
    expect(await theme(page)).toBe("dark");
  });

  test("still works when localStorage is blocked", async ({ page, consoleErrors }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", { get: () => { throw new Error("blocked"); } });
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Toggle light and dark color theme" }).click();
    expect(await theme(page)).toMatch(/light|dark/);
    expect(consoleErrors).toEqual([]);
  });
});

test.describe("greeting opener (motion on)", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("plays, then removes itself so the page is usable", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#hello")).toBeVisible();
    await expect(page.locator("#hello")).toHaveCount(0, { timeout: 8_000 });
    await expect(page.getByRole("link", { name: "About" }).first()).toBeVisible();
  });

  test("can be skipped with a click", async ({ page }) => {
    await page.goto("/");
    await page.locator("#hello").click();
    await expect(page.locator("#hello")).toHaveCount(0, { timeout: 2_000 });
  });

  test("can be skipped with any key", async ({ page, isMobile }) => {
    test.skip(isMobile, "no hardware keyboard");
    await page.goto("/");
    await expect(page.locator("#hello")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#hello")).toHaveCount(0, { timeout: 2_000 });
  });

  test("is hidden from screen readers", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#hello")).toHaveAttribute("aria-hidden", "true");
  });
});

test("users who prefer reduced motion never see the greeting overlay", async ({ page }) => {
  // The project default already emulates prefers-reduced-motion: reduce.
  await page.goto("/");
  await expect(page.locator("#hello")).toBeHidden();
  await expect(page.locator("#hero-name")).toBeVisible();
});
