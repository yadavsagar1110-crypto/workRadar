# WorkRadar

**AI-powered executive command center for engineering & product managers.**

WorkRadar consolidates noisy signals from **Slack**, **Jira**, **GitHub**, and **Email** into a calm, 10-second briefing answering the four questions every manager needs answered each day:

1. **Top Work for the Day** — AI-ranked focus priorities with impact score, progress tracking, pinning, completion, and cross-tool rationale.
2. **What Happened Today** — Deduplicated executive digest (plus a toggleable **Raw Signals** inspector) showing shipped milestones, decisions, alerts, and reviews.
3. **What Requires Immediate Attention** — SLA-aware triage queue for incidents, approvals, customer escalations, and stale PRs with one-click Resolve, Snooze, Delegate, and an audit log.
4. **Who is Blocked** — Interactive SVG dependency bottleneck map and blocker cards with AI-drafted nudge messages and instant unblock actions.

## Running WorkRadar

Zero installs or build steps required!

- **Option 1 (Direct):** Open [index.html](index.html) directly in any modern browser.
- **Option 2 (Local Server):** Double-click `Start-WorkRadar.bat` (or run `powershell -NoProfile -ExecutionPolicy Bypass -File .\server.ps1 -Port 4173`) to serve WorkRadar at `http://localhost:4173/`.

## Key Features

- **Dynamic AI Executive Brief:** Automatically updates as you complete priorities, resolve alerts, unblock teammates, or pull live signals.
- **Ask WorkRadar (`Ctrl+K` / `⌘K`):** Natural-language Q&A + instant search across all tools. Works out of the box with a local live-state AI engine, with optional BYO API key support (Google Gemini or OpenAI-compatible) in **Settings**.
- **One-Click Slack Brief:** Generates and copies a crisp leadership/standup summary.
- **AI Nudge Composer:** Pre-drafts context-aware unblock messages citing ticket refs, blocked duration, and downstream impact.
- **Live Signal Simulation:** Click **Pull Signal** in the top bar to inject realistic real-time events across GitHub, Email, and Slack.
- **Correlated Evidence Drawer:** Click any card or row to inspect the exact Slack thread, Jira ticket, GitHub PR/CI check, and Email snippets behind the synthesis, and leave persisted manager notes.
- **Light & Dark Themes:** Seamless daylight executive and midnight radar themes saved in `localStorage`.

## Project Structure

- `index.html` — App shell and ordered script loader (compatible with both `file://` and `http://`).
- `styles/tokens.css`, `layout.css`, `components.css` — Design tokens, dual themes, responsive grid, drawers, and modals.
- `js/data.js` — Cohesive Team Aurora dataset and live simulation events.
- `js/store.js` — State store, `localStorage` persistence, actions, and noise-reduction metrics.
- `js/ai.js` — Executive brief generator, Slack digest formatter, nudge drafter, and Q&A engine (+ optional BYO LLM).
- `js/charts.js` — Responsive inline SVG signal pulse chart and interactive dependency map.
- `js/views.js` — View renderers for Command Brief, Top Work, Attention Queue, Blockers, Activity Digest, Team & Sources, and Detail Drawer.
- `js/app.js` — Event delegation, modals, keyboard shortcuts, and toast notifications.
