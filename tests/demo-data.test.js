import test from "node:test";
import assert from "node:assert/strict";
import { createDemoState, getTomorrow } from "../src/demo-data.js";
import { buildPrepPlan } from "../src/planner.js";

test("home bakery sample creates a next-day plan with a near-expiry estimate", () => {
  const workspace = createDemoState("bakery");
  const plan = buildPrepPlan({ ...workspace, prepDate: getTomorrow(), warningDays: 2 });
  assert.equal(plan.totalOrders, 7);
  assert.equal(plan.shortageCount, 0);
  assert.ok(plan.atRisk.some((item) => item.ingredientId === "butter"));
  assert.ok(plan.estimatedRiskValue > 0);
});

test("tiffin sample demonstrates both near-expiry stock and a shortage", () => {
  const workspace = createDemoState("tiffin");
  const plan = buildPrepPlan({ ...workspace, prepDate: getTomorrow(), warningDays: 2 });
  assert.equal(plan.totalOrders, 22);
  assert.ok(plan.shortageCount > 0);
  assert.ok(plan.atRisk.length > 0);
});
