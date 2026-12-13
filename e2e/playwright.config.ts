import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;
const PORT = 8123;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI
    ? [["github"], ["html", { open: "never" }], ["junit", { outputFile: "test-results/junit.xml" }]]
    : [["list"], ["html", { open: "never" }]],
  // Live link checks hit GitHub/LinkedIn; they run on a schedule, not on every push.
  grepInvert: process.env.EXTERNAL ? undefined : /@external/,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // Skips the greeting overlay and scroll fade-ins so tests see the settled page.
    // The greeting itself is tested with motion turned back on.
    contextOptions: { reducedMotion: "reduce" },
  },

  webServer: {
    command: `node scripts/serve.mjs .. ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    stdout: "ignore",
  },

  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
    { name: "mobile-safari", use: { ...devices["iPhone 13"] } },
  ],
});
