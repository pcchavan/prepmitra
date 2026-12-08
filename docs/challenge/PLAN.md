# Plan

## MVP outcome

Given a prep date, recipes, order quantities, and dated ingredient lots, PrepMitra produces an editable next-day plan showing total ingredient needs, earliest-expiry-first stock allocations, unfilled shortages, and leftover stock expiring within the warning window.

## Non-goals

- Accounts, multi-device sync, customer CRM, payments, sales ledger, or supplier integrations.
- Automatic recipe or demand generation.
- Food safety guidance or a claim that the product prevents waste without field evidence.

## Delivery sequence

1. **Understand:** document the user hypothesis, privacy limits, success signals, and unanswered questions.
2. **Plan:** define the input/output model and deterministic allocation rules.
3. **Build:** create a responsive, local-first UI with realistic synthetic bakery and tiffin examples.
4. **Test:** cover expiry boundaries, FEFO allocation, shortages, mixed recipes, malformed/zero inputs, and persistence behavior where practical.
5. **Review:** inspect accessibility, privacy, date handling, and calculation edge cases; record findings and fixes.
6. **Document:** add setup, limitations, screenshots, and a truthful evidence pack.
7. **Ship:** prepare a runnable release and public repository after user review and publishing authorization.
8. **Automate:** run tests on pull requests and add lightweight scheduled repository maintenance.

## Technical choices

- Plain HTML/CSS/JavaScript, no runtime dependencies, Node's built-in test runner.
- Pure planning logic separated from DOM code for deterministic tests.
- Browser local storage for the MVP; demo data is synthetic and resettable.
- Static hosting is sufficient for the first release; no server or credentials are required.

## Planning rules

- A recipe component's required quantity is `quantityPerOrder × orderCount`.
- Requirements across recipes are added by ingredient and unit.
- Stock lots are eligible only when unexpired on the selected prep date.
- Eligible stock is allocated in ascending expiry-date order (FEFO), with a stable lot-id tie break.
- Shortage is the unmet requirement after all eligible lots are used.
- Near-expiry risk is the remaining quantity in unexpired lots expiring within the configured warning period after the prep date.
- Calculations use numeric quantities; rounding is only for display.

## Risks and mitigations

- **Unvalidated workflow assumptions:** label the problem as a hypothesis and schedule user interviews before expanding features.
- **Date/time zone mistakes:** use calendar-date strings and pure date arithmetic, not locale-dependent timestamp parsing.
- **False confidence in cost/waste estimates:** show inputs and units, call the value an estimate, and avoid impact claims before a pilot.
- **Sensitive business data:** local-only storage, synthetic seeded sample, no customer identifiers, and clear reset/export behavior.
