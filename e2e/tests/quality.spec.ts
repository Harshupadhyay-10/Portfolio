import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "../support/fixtures";

test.describe("page health", () => {
  test("loads with no JavaScript errors and no broken local files", async ({ page, brokenRequests, consoleErrors }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    expect(consoleErrors).toEqual([]);
    expect(brokenRequests).toEqual([]);
  });

  test("every image actually loads", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    for (const img of await page.locator("img").all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), {
        message: `image ${await img.getAttribute("src")} should load`,
      }).toBe(true);
    }
  });

  test("every image has alt text (empty alt only for decoration)", async ({ page }) => {
    await page.goto("/");
    const missing = await page.locator("img:not([alt])").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("src")));
    expect(missing).toEqual([]);
  });

  test("the page still renders its content if Google Fonts is down", async ({ page }) => {
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
    await page.goto("/");
    await expect(page.locator("#hero-name")).toBeVisible();
    await expect(page.locator("#project-grid .card").first()).toBeVisible();
  });
});

test.describe("SEO and sharing", () => {
  test.beforeEach(async ({ page }) => page.goto("/"));

  test("has a title, description, language and favicon", async ({ page, content }) => {
    await expect(page).toHaveTitle(new RegExp(content.name));
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{50,160}/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", /favicon/);
  });

  test("has exactly one h1, and it is the owner's name", async ({ page, content }) => {
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(content.name);
  });

  test("headings do not skip levels", async ({ page }) => {
    const levels = await page.locator("h1, h2, h3, h4, h5, h6").evaluateAll((hs) =>
      hs.filter((h) => (h as HTMLElement).offsetParent !== null).map((h) => Number(h.tagName[1])),
    );
    const skips = levels.flatMap((l, i) => (i > 0 && l > levels[i - 1] + 1 ? [`h${levels[i - 1]} -> h${l}`] : []));
    expect(skips).toEqual([]);
  });

  test("has complete Open Graph tags", async ({ page }) => {
    for (const prop of ["og:title", "og:description", "og:type", "og:image"]) {
      await expect(page.locator(`meta[property="${prop}"]`)).toHaveAttribute("content", /.+/);
    }
  });

  test("og:image is an absolute URL, so link previews can show it @known-bug", async ({ page }) => {
    test.fail(true, "BUG-01: og:image is the relative path 'assets/harsh.jpg'; LinkedIn, Slack and X need an absolute URL, so shared links show no photo");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\//);
  });
});

test.describe("accessibility (axe, WCAG 2.1 AA)", () => {
  const knownBugs = {
    light: "BUG-03 + BUG-04: low-contrast status text (.meta-value--status) in light mode, and the logo link's aria-label does not contain its visible text 'HU' (WCAG 2.5.3)",
    dark: "BUG-04: the logo link's aria-label does not contain its visible text 'HU' (WCAG 2.5.3)",
  };
  for (const scheme of ["light", "dark"] as const) {
    test(`no serious or critical violations in ${scheme} mode @known-bug`, async ({ page }, testInfo) => {
      test.fail(true, knownBugs[scheme]);
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/", { waitUntil: "networkidle" });

      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      await testInfo.attach(`axe-${scheme}.json`, { body: JSON.stringify(results.violations, null, 2), contentType: "application/json" });

      const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(blocking.map((v) => `${v.impact} ${v.id}: ${v.help} (${v.nodes.length}x, e.g. ${v.nodes[0].target})`)).toEqual([]);
    });
  }
});

test.describe("responsive layout", () => {
  // AGENTS.md hard rule: "Must work at phone width (375px) with no horizontal scroll."
  for (const width of [320, 375, 768, 1024, 1440]) {
    for (const scheme of ["light", "dark"] as const) {
      test(`no horizontal scroll at ${width}px in ${scheme} mode`, async ({ page, isMobile }) => {
        test.skip(isMobile, "desktop projects cover the widths; mobile projects use their own device size");
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto("/", { waitUntil: "networkidle" });

        const overflow = await page.evaluate(() => {
          const docWidth = document.documentElement.clientWidth;
          const culprits = [...document.querySelectorAll("body *")]
            .filter((el) => el.getBoundingClientRect().right > docWidth + 1)
            .filter((el) => getComputedStyle(el).position !== "fixed")
            .slice(0, 5)
            .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`);
          return { scroll: document.documentElement.scrollWidth - docWidth, culprits };
        });
        expect(overflow.scroll, `wider than the screen: ${overflow.culprits.join(", ")}`).toBeLessThanOrEqual(0);
      });
    }
  }

  test("fits the device screen with no horizontal scroll", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile projects only");
    await page.goto("/", { waitUntil: "networkidle" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });

  test("tap targets in the contact section are at least 24px (WCAG 2.5.8) @known-bug", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile projects only");
    test.fail(true, "BUG-05: the phone and email links in the contact card are 23px tall, 1px under the WCAG 2.5.8 minimum");
    await page.goto("/");
    const small = await page.locator("#contact a, #contact button").evaluateAll((els) =>
      els
        .map((el) => ({ text: el.textContent?.trim(), box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width > 0 && (box.width < 24 || box.height < 24))
        .map(({ text, box }) => `${text} (${Math.round(box.width)}x${Math.round(box.height)})`),
    );
    expect(small).toEqual([]);
  });
});
