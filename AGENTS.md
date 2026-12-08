# PrepMitra project instructions

## Product goal

Build a small, trustworthy prep planner for Indian home bakers and tiffin services. It turns tomorrow's order counts and ingredient lots into a prep list, uses earliest-expiry stock first, and shows shortages and near-expiry leftovers.

## Working rules

- Keep the first release local-first and dependency-free. Do not add accounts, payment handling, customer names, or a hosted database.
- Use synthetic demo data only. Never commit real customer, business, or employer data, credentials, or private configuration.
- Keep planning calculations in `src/planner.js`, pure and deterministic. Put new edge cases in `tests/planner.test.js`.
- Use Indian rupees for cost display and g, ml, or pcs as explicit units. Do not mix units during allocation.
- Use semantic HTML, keyboard accessible controls, and responsive layouts.
- Before finishing a code change, run `npm test` and report the result. Do not claim a browser interaction was verified unless it was actually exercised.
- Update the README and challenge evidence when product behavior, setup, or lifecycle decisions change.
- Treat inventory calculations as planning estimates. Do not present them as food-safety advice; expired stock must never be allocated.

## Review checklist

- Is expired stock excluded from planned use?
- Are same-ingredient lots allocated earliest-expiry-first?
- Are shortages and near-expiry leftovers calculated from the same plan?
- Do empty, malformed, and zero-order inputs fail safely?
- Does the change preserve local-only storage and synthetic demo data?
