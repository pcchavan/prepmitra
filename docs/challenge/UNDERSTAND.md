# Understand

## Challenge and date

- Workshop attended: 8 December 2026.
- Challenge deadline: 8 January 2027 (one month from workshop date).
- Project: PrepMitra, a prep and stock planner for Indian home bakers and tiffin services.

## Problem hypothesis

Small made-to-order food businesses often plan tomorrow's prep across order messages, handwritten stock notes, and memory. This can leave the owner unsure what to prepare, which ingredient batch to use first, or what needs buying. Near-expiry stock can be missed while the owner focuses on fulfilling orders.

This is a hypothesis to validate with users, not a claim that interviews or field research have already happened.

## Primary user

One-person or family-run Indian home bakery or tiffin service that takes orders in advance, tracks ingredient stock informally, and wants a quick next-day prep plan. The first version assumes the operator can enter counts and stock batches manually.

## Jobs to be done

1. Turn a small set of next-day order counts into ingredient requirements.
2. See which stock lots to use first, with earliest-expiry-first allocation.
3. Spot shortages before prep starts.
4. Notice near-expiry stock left after tomorrow's orders are planned.

## Success signals to validate

- A first-time operator can enter or adjust a demo order plan without help.
- The prep plan is understandable at a glance and can be used during a real prep session.
- The plan correctly prioritizes valid lots by expiry, never assigns expired lots, and identifies shortfalls.
- A pilot user reports fewer missed near-expiry ingredients or less time spent reconciling orders and stock.

No user interviews, pilot outcomes, or waste-reduction figures are claimed yet. Record them in `docs/evidence/field-notes.md` only after they happen and with consent.

## Privacy and scope

- Store only recipe quantities, order counts, and stock lots in browser local storage.
- Do not collect customer names, phone numbers, addresses, payment details, or precise business location.
- Use synthetic data in the public demo and repository.
- No food-safety claims, inventory accounting, ordering, invoicing, or demand forecasting in the MVP.

## Open questions

- Do bakers and tiffin operators prefer entering tomorrow's orders by item, batch, or meal slot?
- Which local units are most common for their recipes: grams, millilitres, pieces, or household measures?
- How many days ahead should the near-expiry warning look?
- Would operators use this as a standalone planner, or do they need CSV import from an existing workflow?
