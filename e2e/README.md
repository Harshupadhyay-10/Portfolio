# Site tests

Playwright tests for the portfolio. This folder is dev-only tooling. The site itself still has no dependencies and no build step.

**About 200 tests across Chromium, Firefox, WebKit, Pixel 7 and iPhone 13, about 45 seconds locally.** Each browser runs as its own job in [GitHub Actions](../.github/workflows/e2e.yml) on every push. A weekly scheduled run also checks that external project links still work.

## Run it

```bash
cd e2e
npm ci
npx playwright install
npm test                  # all browsers
npm run test:chromium     # one browser, fastest
npm run test:links        # live check of GitHub / demo links (network)
npm run test:known-bugs   # only the tests that document open bugs
npm run report
```

## What is covered

| File                        | What it checks                                                                                     |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `content.spec.ts`           | The page renders exactly what `content.js` holds. Links are safe (`target=_blank` + `rel=noopener`). Contact `tel:`/`mailto:` links are correct. Sections hide when their data is empty. Text is rendered as text, never HTML (XSS guard). |
| `navigation.spec.ts`        | ARIA snapshots of the nav (desktop and phone). Every `#anchor` has a target. Nav links scroll their section into view, not under the sticky header. Back to top works. Keyboard focus is visible. |
| `theme-and-motion.spec.ts`  | The dark/light toggle follows the system theme, persists after a reload, and survives blocked `localStorage`. The greeting plays, can be skipped by click or key, and is hidden from screen readers. `prefers-reduced-motion` turns it off. |
| `quality.spec.ts`           | No JS errors or broken files. Images load and have alt text. The page works when Google Fonts is down. SEO and Open Graph tags are present. Headings don't skip levels. axe WCAG 2.1 AA scans in light and dark mode. No horizontal scroll at 320–1440 px. Tap target sizes on phones. |
| `external-links.spec.ts`    | Every repo, demo and profile link still responds (weekly, `@external`).                             |

## How it is built

- **`content.js` is the oracle.** Tests read the real data in Node and compare the page against it, so a copy edit never breaks a test.
- **Network interception.** `page.route` serves altered `content.js` to test empty states and an XSS payload, and blocks Google Fonts to test the fallback.
- **Behaviour under user preferences.** The tests emulate `prefers-color-scheme` and `prefers-reduced-motion`, and also run with `localStorage` blocked.
- **ARIA snapshots** (`toMatchAriaSnapshot`) check navigation structure. Unlike pixel screenshots, they give the same result on macOS and Linux CI.
- **Reliable local server.** `scripts/serve.mjs` is a small static server with no dependencies. `python3 -m http.server` dropped connections under parallel browsers.
- **AGENTS.md hard rules** (375px with no horizontal scroll, dark mode, reduced motion) are now automated checks.

## Bugs found

Each bug has a test tagged `@known-bug` that uses `test.fail()`. The test passes while the bug exists. Once someone fixes the bug, the test starts failing, which is the reminder to remove the `test.fail()` line so the test becomes a normal regression guard.

| ID     | Severity | Bug                                                                                                                        | File to fix (owner) |
| ------ | -------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| [BUG-01](https://github.com/Harshupadhyay-10/Portfolio/issues/2) | Medium   | `og:image` is the relative path `assets/harsh.jpg`. LinkedIn, Slack and X need an absolute URL, so shared links show no photo. | `index.html` (UI)   |
| [BUG-02](https://github.com/Harshupadhyay-10/Portfolio/issues/3) | Low      | `script.js` expects `#experience-section` to start hidden, but it has no `hidden` attribute. With no experience data, an empty "Work" section and its nav link still show. | `index.html` (UI)   |
| [BUG-03](https://github.com/Harshupadhyay-10/Portfolio/issues/4) | Medium   | Light mode: the status text (`.meta-value--status`) fails WCAG 1.4.3 colour contrast.                                       | `styles.css` (UI)   |
| [BUG-04](https://github.com/Harshupadhyay-10/Portfolio/issues/5) | Medium   | The logo link's `aria-label` ("Harsh Upadhyay Portfolio") does not contain its visible text "HU". This breaks WCAG 2.5.3, so voice-control users can't say what they see. | `index.html` (UI)   |
| [BUG-05](https://github.com/Harshupadhyay-10/Portfolio/issues/6) | Low      | On phones, the phone and email links in the contact card are 23px tall, 1px under the WCAG 2.5.8 minimum target size.      | `styles.css` (UI)   |
