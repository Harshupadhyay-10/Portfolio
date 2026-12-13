import { test as base, expect, Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";

/** Shape of window.PORTFOLIO in content.js (only the parts the tests read). */
export type Portfolio = {
  name: string;
  links: Record<string, string>;
  projects: { title: string; repo?: string; live?: string; tags: string[] }[];
  contributions: { title: string; repo?: string; live?: string; tags: string[] }[];
  experience: unknown[];
  education: unknown[];
  certifications: string[];
  highlights: unknown[];
  skills: Record<string, string[]>;
  [key: string]: unknown;
};

const CONTENT_JS = path.resolve(__dirname, "../../content.js");

/** Reads content.js the same way the browser does, so tests use the real data as their oracle. */
export function loadContent(): Portfolio {
  const sandbox = { window: {} as { PORTFOLIO?: Portfolio } };
  vm.runInNewContext(readFileSync(CONTENT_JS, "utf8"), sandbox);
  return sandbox.window.PORTFOLIO!;
}

/** Serves a modified content.js, to test how the page renders other data. */
export async function serveContent(page: Page, edit: (p: Portfolio) => void) {
  const data = loadContent();
  edit(data);
  await page.route("**/content.js", (route) =>
    route.fulfill({ contentType: "text/javascript", body: `window.PORTFOLIO = ${JSON.stringify(data)};` }),
  );
}

type Fixtures = {
  content: Portfolio;
  /** Same-origin requests that failed or returned 4xx/5xx while the test ran. */
  brokenRequests: string[];
  /** Uncaught page errors and console.error messages. */
  consoleErrors: string[];
};

export const test = base.extend<Fixtures>({
  content: async ({}, use) => use(loadContent()),

  brokenRequests: async ({ page, baseURL }, use) => {
    const broken: string[] = [];
    page.on("requestfailed", (r) => r.url().startsWith(baseURL!) && broken.push(`${r.url()} (${r.failure()?.errorText})`));
    page.on("response", (r) => r.url().startsWith(baseURL!) && r.status() >= 400 && broken.push(`${r.url()} (${r.status()})`));
    await use(broken);
  },

  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await use(errors);
  },
});

export { expect };
