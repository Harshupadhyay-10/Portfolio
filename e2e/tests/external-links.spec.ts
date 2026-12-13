import { expect, test } from "../support/fixtures";

// Checks that the GitHub repos and live demos linked from the page still exist.
// Runs on a weekly schedule (EXTERNAL=1), not on every push, so a third-party
// outage never blocks a pull request.
test.describe("external links @external", () => {
  test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile, "one browser is enough");

  test("every project's code and live links respond", async ({ request, content }) => {
    const urls = [...content.projects, ...content.contributions]
      .flatMap((p) => [p.repo, p.live])
      .filter((u): u is string => !!u && /^https?:/.test(u));

    const dead: string[] = [];
    for (const url of new Set(urls)) {
      const res = await request.get(url, { maxRedirects: 5, timeout: 20_000, failOnStatusCode: false });
      if (res.status() >= 400) dead.push(`${url} -> ${res.status()}`);
    }
    expect(dead).toEqual([]);
  });

  test("the GitHub profile link responds", async ({ request, content }) => {
    const res = await request.get(content.links.github, { failOnStatusCode: false });
    expect(res.status()).toBeLessThan(400);
  });
});
