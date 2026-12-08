---
name: verify-prepmitra-release
description: Verify a PrepMitra change before a demo or release. Use when asked to run release checks, inspect a candidate release, or prepare evidence that the planner still works.
---

# Verify a PrepMitra release

1. Read `AGENTS.md`, `README.md`, and the latest lifecycle entries in `docs/evidence/stage-log.md`.
2. Inspect the diff and confirm the change stays within the local-first privacy boundary: no customer identifiers, credentials, remote write paths, or unapproved dependencies.
3. Run `npm test`. Report the exact pass/fail count; do not repair unrelated failures silently.
4. Inspect the planner path for the applicable cases: expiry-date boundary, FEFO ordering, shortage calculation, near-expiry leftovers, and explicit units.
5. If a browser is available, run the app locally and check the changed flow at desktop and narrow mobile widths. Record what was actually observed; do not claim a browser check based only on source inspection.
6. Update `docs/evidence/stage-log.md` with the observed command, result, and any remaining limitation.
7. Summarize readiness and findings. Do not create a public release, publish data, or claim user validation.
