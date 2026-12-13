import { expect, test } from "../support/fixtures";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("on phones the navigation keeps only About, Projects and Contact", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone layout only");
  // Deliberate: styles.css hides the other links below 420px to avoid horizontal scrolling.
  await expect(page.getByRole("navigation", { name: "Primary" })).toMatchAriaSnapshot(`
    - navigation "Primary":
      - link "About"
      - link "Projects"
      - link "Contact"
  `);
});

test("the primary navigation has the expected structure", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop layout only");
  await expect(page.getByRole("navigation", { name: "Primary" })).toMatchAriaSnapshot(`
    - navigation "Primary":
      - link "About"
      - link "Projects"
      - link "Experience"
      - link "Tech Specs"
      - link "Home Lab"
      - link "Education"
      - link "Contact"
  `);
});

test("every in-page link points at an element that exists", async ({ page }) => {
  const hashes = await page.locator('a[href^="#"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
  const missing = [];
  for (const hash of hashes) {
    if ((await page.locator(hash).count()) === 0) missing.push(hash);
  }
  expect(missing).toEqual([]);
});

test("each nav link scrolls its section into view", async ({ page, isMobile }) => {
  const nav = page.getByRole("navigation", { name: "Primary" });
  test.skip(isMobile && !(await nav.isVisible()), "nav links are collapsed on this viewport");

  for (const link of await nav.getByRole("link").all()) {
    const target = (await link.getAttribute("href"))!;
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${target}$`));
    await expect(page.locator(target)).toBeInViewport();
  }
});

test("the sticky header does not cover section headings after jumping", async ({ page, isMobile }) => {
  const nav = page.getByRole("navigation", { name: "Primary" });
  test.skip(isMobile && !(await nav.isVisible()), "nav links are collapsed on this viewport");

  await nav.getByRole("link", { name: "Projects" }).click();
  const header = (await page.locator("header.nav").boundingBox())!;
  const heading = (await page.locator("#projects h2").boundingBox())!;
  expect(heading.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
});

test("Back to top returns to the top of the page", async ({ page }) => {
  await page.locator("footer").scrollIntoViewIfNeeded();
  await page.getByRole("link", { name: "Back to top" }).click();
  await expect(page.locator("#hero-name")).toBeInViewport();
});

test("the hero call-to-action buttons go to Contact and Projects", async ({ page }) => {
  const hero = page.locator(".hero");
  await expect(hero.locator('[data-bind="heroCta"]')).toHaveAttribute("href", "#contact");
  await expect(hero.locator('[data-bind="heroCta2"]')).toHaveAttribute("href", "#projects");
});

test("keyboard users can reach the nav and see where focus is", async ({ page, browserName, isMobile }) => {
  test.skip(isMobile, "no hardware keyboard");
  test.skip(browserName === "webkit", "Safari skips links on Tab unless the user enables it");
  await page.keyboard.press("Tab");
  const first = page.locator(":focus");
  await expect(first).toHaveAttribute("href", "#top");

  const outline = await first.evaluate((el) => {
    const s = getComputedStyle(el);
    return { style: s.outlineStyle, width: parseFloat(s.outlineWidth), shadow: s.boxShadow };
  });
  expect(outline.style !== "none" && outline.width > 0 || outline.shadow !== "none", "focused link needs a visible focus ring").toBe(true);
});
