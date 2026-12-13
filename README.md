# Portfolio

[![Site tests](https://github.com/Harshupadhyay-10/Portfolio/actions/workflows/e2e.yml/badge.svg)](https://github.com/Harshupadhyay-10/Portfolio/actions/workflows/e2e.yml)

Personal portfolio site. Plain HTML/CSS/JS, no build step.

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

- Change text → `content.js`
- Change look → `styles.css` (design tokens at the top)
- Agents: read `AGENTS.md`; tasks live in `TASKS.md`

## Tests

The `e2e/` folder holds Playwright tests that run on 5 browsers and devices in CI. They cover content rendering, navigation, the theme toggle, reduced motion, accessibility (axe), responsive layout and SEO. See [e2e/README.md](e2e/README.md) for the test strategy and the 5 bugs they found (all fixed).
