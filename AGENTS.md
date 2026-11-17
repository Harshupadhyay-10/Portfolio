# AGENTS.md: shared rules for every AI agent on this repo

This file is the single source of truth for Claude Code, Antigravity, Codex,
Cursor, or any other agent working here. Tool-specific files (`CLAUDE.md`,
`.agent/rules/`) only point back to this one. **Edit rules here, nowhere else.**

## Project

Static personal portfolio. No build step, no framework, no npm dependencies.
Open `index.html` directly, or run `python3 -m http.server 8000`.

## File ownership: stay in your lane

| File / folder      | What it holds                       | Owner (default)        |
|--------------------|-------------------------------------|------------------------|
| `content.js`       | All text, links, project data       | Content agent / human  |
| `styles.css`       | All visual design (tokens at top)   | UI agent (Antigravity) |
| `index.html`       | Page structure and section order    | UI agent (Antigravity) |
| `script.js`        | Rendering + interactions            | Logic agent (Claude)   |
| `assets/`          | Images, résumé PDF, favicon         | Anyone, add only       |
| `AGENTS.md`, `TASKS.md` | Coordination                   | Human (agents may tick tasks) |

- Never hard-code copy in HTML/JS; put it in `content.js`.
- Never put colours, sizes or fonts anywhere except `styles.css` (use the `:root` tokens).
- If a task needs a file you don't own, note it in `TASKS.md` instead of editing it.

## Workflow

1. Pick an unclaimed task in `TASKS.md`, write your agent name next to it.
2. Work on a branch named `<agent>/<short-task>` (e.g. `antigravity/hero-redesign`).
3. Keep commits small; message format: `<area>: <what changed>`.
4. Before finishing: open the page and check it at 375px width and in dark mode.
5. Mark the task done in `TASKS.md`. A human merges to `main`.

## Hard rules

- No new dependencies, CDNs or build tools without the human's approval
  (Google Fonts is already allowed).
- Must work at phone width (375px) with no horizontal scroll.
- Must support light and dark mode via the existing tokens.
- Respect `prefers-reduced-motion`.
- Don't invent facts about the owner (jobs, metrics, dates). Leave a `TODO` instead.
- Never commit secrets, or any phone number or email other than the owner's public
  contact phone and email already in `content.js`. Never publish referees' details.
