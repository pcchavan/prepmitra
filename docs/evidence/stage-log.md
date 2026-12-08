# Lifecycle stage log

Updated as work happens. “Complete” means there is an artifact or observed result in this repository; it does not imply the overall challenge submission is complete.

| Stage | Status | Evidence / next proof |
|---|---|---|
| Understand | In progress | Problem and user assumptions are documented in `docs/challenge/UNDERSTAND.md`. Next: user conversations and consented, anonymized field notes. |
| Plan | Complete for MVP scope | `docs/challenge/PLAN.md`; validate scope with target users before expanding. |
| Build | In progress | Source in `app.js`, `src/`, and `index.html`; continue after browser verification and user feedback. |
| Test | In progress | `npm test` passes (10 tests). Browser preview could not reach the local server in this environment; manual interaction check remains pending. |
| Review | Pending | Run a dedicated Codex code review on a reviewable change; record findings, fixes, and remaining risks. |
| Document | In progress | `README.md`, `AGENTS.md`, challenge notes, and this evidence pack. |
| Ship | Pending | Create public GitHub repository and deploy a demo or attach runnable release after review and authorization. |
| Automate | In progress | CI and dependency automation are planned; mark complete only after configured workflows run successfully. |

## Decisions and changes

- 2026-12-08: Chose a local-first planner for both home bakery and tiffin service workflows. No customer identifiers are required.
- 2026-12-08: Implemented deterministic FEFO allocation with expired stock excluded; `npm test` passes (10 tests). `node --check` passes on app, planner, demo data, service worker, and server.
- 2026-12-08: Tried a local browser preview; the in-app browser timed out and the shell could not reach the preview port, so no visual/browser interaction is claimed.
- 2026-12-08: No field research or pilot has yet been represented as complete.
