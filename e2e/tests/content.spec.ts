import { expect, serveContent, test } from "../support/fixtures";

// content.js is the single source of truth for copy, so the rendered page
// is checked against it, not against hard-coded strings.

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("renders one card per project and contribution, in order", async ({ page, content }) => {
  const projects = page.locator("#project-grid .card__title");
  const contributions = page.locator("#contribution-grid .card__title");
  await expect(projects).toHaveText(content.projects.map((p) => p.title));
  await expect(contributions).toHaveText(content.contributions.map((p) => p.title));
});

test("every project links to its code and live site, opening safely in a new tab", async ({ page, content }) => {
  for (const [grid, list] of [["#project-grid", content.projects], ["#contribution-grid", content.contributions]] as const) {
    const cards = page.locator(`${grid} .card`);
    for (const [i, proj] of list.entries()) {
      const card = cards.nth(i);
      for (const [label, href] of [["Code ↗", proj.repo], ["Live ↗", proj.live]] as const) {
        const link = card.getByRole("link", { name: label });
        if (!href) {
          await expect(link, `${proj.title} has no ${label}`).toHaveCount(0);
          continue;
        }
        await expect(link).toHaveAttribute("href", href);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /noopener/);
      }
    }
  }
});

test("renders every skill group, education entry, certification and highlight", async ({ page, content }) => {
  await expect(page.locator("#skills-grid .skills__group h3")).toHaveText(Object.keys(content.skills));
  for (const [group, items] of Object.entries(content.skills)) {
    await expect(page.locator(".skills__group").filter({ hasText: group }).locator("li")).toHaveText(items);
  }
  await expect(page.locator("#education-list > li")).toHaveCount(content.education.length);
  await expect(page.locator("#cert-list > li")).toHaveText(content.certifications);
  await expect(page.locator("#highlights > li")).toHaveCount(content.highlights.length);
  await expect(page.locator("#experience-list > li")).toHaveCount(content.experience.length);
});

test("fills every data-bind placeholder from content.js", async ({ page }) => {
  const empty = await page.locator("[data-bind]").evaluateAll((nodes) =>
    nodes.filter((n) => !n.textContent?.trim()).map((n) => (n as HTMLElement).dataset.bind),
  );
  expect(empty).toEqual([]);
});

test("contact links use clean tel: and mailto: URLs", async ({ page, content }) => {
  const details = page.locator("#contact-details");
  await expect(details.locator('a[href^="tel:"]')).toHaveAttribute("href", `tel:${content.links.phone.replace(/\s+/g, "")}`);
  await expect(details.locator('a[href^="mailto:"]')).toHaveAttribute("href", `mailto:${content.links.email}`);
  await expect(page.locator("#contact-links").getByRole("link", { name: "Email me" })).toHaveAttribute("href", `mailto:${content.links.email}`);
});

test("hides the résumé button while no résumé is set", async ({ page, content }) => {
  test.skip(!!content.links.resume, "a résumé is configured");
  await expect(page.locator("#contact-links").getByRole("link", { name: /Résumé/ })).toHaveCount(0);
});

test("shows the current year in the footer", async ({ page }) => {
  await expect(page.locator("#year")).toHaveText(String(new Date().getFullYear()));
});

test.describe("with different content", () => {
  test("hides the Work section and its nav link when there is no experience", async ({ page }) => {
    await serveContent(page, (p) => (p.experience = []));
    await page.goto("/");
    await expect(page.locator("#experience-section")).toBeHidden();
    await expect(page.locator('nav a[href="#experience-section"]')).toBeHidden();
  });

  test("hides Education and its nav link when there is no education or certification", async ({ page }) => {
    await serveContent(page, (p) => {
      p.education = [];
      p.certifications = [];
    });
    await page.goto("/");
    await expect(page.locator("#education")).toBeHidden();
    await expect(page.locator('nav a[href="#education"]')).toBeHidden();
  });

  test("a project without links renders without a links row", async ({ page }) => {
    await serveContent(page, (p) => {
      delete p.projects[0].repo;
      delete p.projects[0].live;
    });
    await page.goto("/");
    await expect(page.locator("#project-grid .card").first().locator(".card__links")).toHaveCount(0);
  });

  test("renders text as text, never as HTML", async ({ page }) => {
    // Guards against someone switching textContent to innerHTML in script.js.
    await serveContent(page, (p) => (p.projects[0].title = '<img src=x onerror="window.__xss=1">'));
    await page.goto("/");
    await expect(page.locator("#project-grid .card__title").first()).toHaveText('<img src=x onerror="window.__xss=1">');
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  });

  test("builds initials from the name", async ({ page }) => {
    await serveContent(page, (p) => (p.name = "Ada Lovelace King"));
    await page.goto("/");
    const initials = page.locator('[data-bind="initials"]');
    if ((await initials.count()) === 0) test.skip(true, "no initials placeholder in the current layout");
    await expect(initials.first()).toHaveText("ALK");
  });
});
