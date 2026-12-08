# PrepMitra

**Tomorrow, sorted.** PrepMitra is a small, local-first prep planner for Indian home bakers and tiffin services. Enter tomorrow's order counts, keep ingredient batches and best-before dates current, and get an earliest-expiry-first prep list with shortages and near-expiry leftovers.

> The current demo uses synthetic data. The problem and workflow are hypotheses that still need validation with bakers and tiffin operators. PrepMitra is a planning aid, not food-safety guidance or an inventory accounting system.

## Try the demo

Requires Node.js 22 or later. No package installation or external service is needed.

```sh
npm test
npm run dev
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). Switch between a home bakery and tiffin sample workspace, adjust order counts and ingredient quantities or dates, then review the prep plan. The planner updates locally and stores edits in browser local storage. Use the reset icon to restore synthetic demo data.

## What the MVP does

- Converts each recipe's per-order quantities into total prep requirements.
- Allocates unexpired stock lots by earliest expiry date (FEFO).
- Shows unmet quantities and estimates the value of near-expiry leftovers when unit costs are available.
- Stores data only in the current browser profile; there are no accounts or network writes.
- Includes a service worker for app-shell caching after first load.

## Privacy and limitations

- Demo data is synthetic. Do not enter customer details or confidential business information into the public demo.
- Your manually entered workspace is stored in this browser's local storage. Clearing site data removes it; there is no cloud backup or sync.
- The first version has fixed demo recipes and ingredient sets. You can change order counts, quantities, and dates; custom recipes and adding new ingredient types are not implemented yet.
- Cost-at-risk is an estimate from the entered unit cost and remaining quantity. It does not claim actual waste or savings.
- Expiry dates are supplied by the operator. PrepMitra does not decide whether food is safe to use.

## Project map

- `AGENTS.md` — durable Codex and contributor instructions.
- `src/planner.js` — pure, deterministic demand and FEFO allocation logic.
- `src/demo-data.js` — synthetic bakery and tiffin sample workspaces.
- `tests/planner.test.js` — planner behavior and edge-case tests.
- `tests/demo-data.test.js` — end-to-end checks for both synthetic kitchen profiles.
- `.agents/skills/verify-prepmitra-release/SKILL.md` — repeatable release-verification workflow for Codex.
- `docs/challenge/` — understand and plan records.
- `docs/evidence/` — honest evidence pack and model-use log.

## Challenge status

The one-month challenge window starts 8 December 2026 and ends 8 January 2027. See [the challenge plan](docs/challenge/PLAN.md) and [the evidence pack](docs/evidence/README.md). User interviews, external review, public publishing, deployment, and challenge submission are not claimed complete.

## License

MIT. See [LICENSE](LICENSE).
