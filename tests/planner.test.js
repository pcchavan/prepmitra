import test from "node:test";
import assert from "node:assert/strict";
import { buildPrepPlan } from "../src/planner.js";

const recipes = [
  { id: "lunch", name: "Lunch bowl", ingredients: [{ ingredientId: "rice", name: "Rice", quantity: 100, unit: "g" }] },
];

test("aggregates recipe demand and allocates stock earliest-expiry-first", () => {
  const plan = buildPrepPlan({
    prepDate: "2026-12-10",
    recipes,
    orders: { lunch: 2 },
    lots: [
      { id: "later", ingredientId: "rice", name: "Rice", quantity: 300, unit: "g", expiresOn: "2026-12-20" },
      { id: "first", ingredientId: "rice", name: "Rice", quantity: 150, unit: "g", expiresOn: "2026-12-12" },
    ],
  });

  assert.equal(plan.totalOrders, 2);
  assert.equal(plan.ingredients[0].required, 200);
  assert.deepEqual(plan.ingredients[0].allocations, [{ lotId: "first", expiresOn: "2026-12-12", quantity: 150 }, { lotId: "later", expiresOn: "2026-12-20", quantity: 50 }]);
  assert.equal(plan.ingredients[0].shortage, 0);
});

test("never allocates stock that expires before the prep date", () => {
  const plan = buildPrepPlan({
    prepDate: "2026-12-10",
    recipes,
    orders: { lunch: 1 },
    lots: [{ id: "expired", ingredientId: "rice", quantity: 500, unit: "g", expiresOn: "2026-12-09" }],
  });

  assert.equal(plan.ingredients[0].allocated, 0);
  assert.equal(plan.ingredients[0].shortage, 100);
  assert.equal(plan.atRisk.length, 0);
});

test("reports near-expiry leftovers and estimates their value", () => {
  const plan = buildPrepPlan({
    prepDate: "2026-12-10",
    warningDays: 2,
    recipes,
    orders: { lunch: 1 },
    lots: [{ id: "milk", ingredientId: "rice", name: "Rice", quantity: 150, unit: "g", expiresOn: "2026-12-12", unitCost: 0.08 }],
  });

  assert.equal(plan.atRisk[0].quantity, 50);
  assert.equal(plan.atRisk[0].estimatedValue, 4);
  assert.equal(plan.estimatedRiskValue, 4);
});

test("does not flag leftovers outside the warning window", () => {
  const plan = buildPrepPlan({
    prepDate: "2026-12-10",
    warningDays: 2,
    recipes,
    orders: { lunch: 1 },
    lots: [{ id: "rice", ingredientId: "rice", quantity: 200, unit: "g", expiresOn: "2026-12-15" }],
  });
  assert.equal(plan.atRisk.length, 0);
});

test("zero orders create no ingredient demand", () => {
  const plan = buildPrepPlan({
    prepDate: "2026-12-10",
    recipes,
    orders: { lunch: 0 },
    lots: [],
  });
  assert.equal(plan.totalOrders, 0);
  assert.deepEqual(plan.ingredients, []);
});

test("rejects invalid dates, fractional orders, and unit mismatches", () => {
  assert.throws(() => buildPrepPlan({ prepDate: "2026-02-30" }), /Invalid calendar date/);
  assert.throws(() => buildPrepPlan({ prepDate: "2026-12-10", recipes, orders: { lunch: 1.5 } }), /whole number/);
  assert.throws(() => buildPrepPlan({
    prepDate: "2026-12-10",
    recipes,
    orders: { lunch: 1 },
    lots: [{ id: "rice", ingredientId: "rice", quantity: 500, unit: "kg", expiresOn: "2026-12-20" }],
  }), /does not match/);
});

test("treats stock expiring on prep day as usable and warns about its leftover", () => {
  const plan = buildPrepPlan({
    prepDate: "2026-12-10",
    recipes,
    orders: { lunch: 1 },
    lots: [{ id: "today", ingredientId: "rice", quantity: 150, unit: "g", expiresOn: "2026-12-10" }],
  });
  assert.equal(plan.ingredients[0].shortage, 0);
  assert.equal(plan.atRisk[0].daysToExpiry, 0);
  assert.equal(plan.atRisk[0].quantity, 50);
});

test("rejects duplicate lot identifiers to avoid stock collisions", () => {
  assert.throws(() => buildPrepPlan({
    prepDate: "2026-12-10",
    recipes,
    orders: { lunch: 1 },
    lots: [
      { id: "same", ingredientId: "rice", quantity: 100, unit: "g", expiresOn: "2026-12-12" },
      { id: "same", ingredientId: "rice", quantity: 100, unit: "g", expiresOn: "2026-12-14" },
    ],
  }), /Duplicate stock lot id/);
});
