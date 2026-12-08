const DAY_MS = 24 * 60 * 60 * 1000;
const EPSILON = 1e-9;

function parseDay(day) {
  if (typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    throw new TypeError(`Expected a calendar date in YYYY-MM-DD format, received: ${day}`);
  }
  const date = new Date(`${day}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) {
    throw new TypeError(`Invalid calendar date: ${day}`);
  }
  return date;
}

function daysBetween(start, end) {
  return Math.round((parseDay(end).getTime() - parseDay(start).getTime()) / DAY_MS);
}

function nonNegativeNumber(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new TypeError(`${label} must be a finite, non-negative number`);
  }
  return number;
}

/**
 * Build a deterministic next-day prep plan using earliest-expiry-first stock allocation.
 * Quantities are never rounded here; callers should round only for display.
 */
export function buildPrepPlan({
  prepDate,
  warningDays = 2,
  recipes = [],
  orders = {},
  lots = [],
}) {
  parseDay(prepDate);
  const warningWindow = nonNegativeNumber(warningDays, "warningDays");
  if (!Number.isInteger(warningWindow)) throw new TypeError("warningDays must be a whole number of days");
  if (!Array.isArray(recipes) || !Array.isArray(lots) || !orders || typeof orders !== "object" || Array.isArray(orders)) {
    throw new TypeError("recipes, lots, and orders must be provided in supported formats");
  }

  const recipeById = new Map();
  const ingredientUnits = new Map();
  for (const recipe of recipes) {
    if (!recipe?.id || !Array.isArray(recipe.ingredients)) throw new TypeError("Each recipe needs an id and ingredients list");
    if (recipeById.has(recipe.id)) throw new TypeError(`Duplicate recipe id: ${recipe.id}`);
    recipeById.set(recipe.id, recipe);
    for (const component of recipe.ingredients) {
      if (!component?.ingredientId || !component.unit) throw new TypeError("Each recipe ingredient needs an id and unit");
      const quantity = nonNegativeNumber(component.quantity, `Recipe ${recipe.id} ingredient quantity`);
      if (quantity === 0) throw new TypeError("Recipe ingredient quantities must be greater than zero");
      const existingUnit = ingredientUnits.get(component.ingredientId);
      if (existingUnit && existingUnit !== component.unit) {
        throw new TypeError(`Ingredient ${component.ingredientId} uses mixed units (${existingUnit} and ${component.unit})`);
      }
      ingredientUnits.set(component.ingredientId, component.unit);
    }
  }

  const demand = new Map();
  let totalOrders = 0;
  for (const [recipeId, rawCount] of Object.entries(orders)) {
    const count = nonNegativeNumber(rawCount, `Order count for ${recipeId}`);
    if (!Number.isInteger(count)) throw new TypeError(`Order count for ${recipeId} must be a whole number`);
    if (!recipeById.has(recipeId)) throw new TypeError(`Unknown recipe in orders: ${recipeId}`);
    totalOrders += count;
    if (count === 0) continue;
    for (const component of recipeById.get(recipeId).ingredients) {
      const current = demand.get(component.ingredientId) ?? {
        ingredientId: component.ingredientId,
        name: component.name ?? component.ingredientId,
        unit: component.unit,
        required: 0,
      };
      current.required += Number(component.quantity) * count;
      demand.set(component.ingredientId, current);
    }
  }

  const remainingByLot = new Map();
  const lotsByIngredient = new Map();
  const lotIds = new Set();
  for (const lot of lots) {
    if (!lot?.id || !lot.ingredientId || !lot.unit || !lot.expiresOn) {
      throw new TypeError("Each stock lot needs an id, ingredientId, unit, and expiry date");
    }
    if (lotIds.has(lot.id)) throw new TypeError(`Duplicate stock lot id: ${lot.id}`);
    lotIds.add(lot.id);
    parseDay(lot.expiresOn);
    const quantity = nonNegativeNumber(lot.quantity, `Stock quantity for lot ${lot.id}`);
    const unit = ingredientUnits.get(lot.ingredientId);
    if (unit && unit !== lot.unit) {
      throw new TypeError(`Stock lot ${lot.id} unit ${lot.unit} does not match recipe unit ${unit}`);
    }
    remainingByLot.set(lot.id, quantity);
    const bucket = lotsByIngredient.get(lot.ingredientId) ?? [];
    bucket.push(lot);
    lotsByIngredient.set(lot.ingredientId, bucket);
  }
  for (const bucket of lotsByIngredient.values()) {
    bucket.sort((a, b) => a.expiresOn.localeCompare(b.expiresOn) || String(a.id).localeCompare(String(b.id)));
  }

  const ingredients = [...demand.values()].sort((a, b) => a.name.localeCompare(b.name)).map((need) => {
    let remainingNeed = need.required;
    const allocations = [];
    const candidates = (lotsByIngredient.get(need.ingredientId) ?? [])
      .filter((lot) => lot.expiresOn >= prepDate && remainingByLot.get(lot.id) > EPSILON);
    for (const lot of candidates) {
      if (remainingNeed <= EPSILON) break;
      const available = remainingByLot.get(lot.id);
      const quantity = Math.min(available, remainingNeed);
      allocations.push({ lotId: lot.id, expiresOn: lot.expiresOn, quantity });
      remainingByLot.set(lot.id, available - quantity);
      remainingNeed -= quantity;
    }
    const allocated = need.required - Math.max(0, remainingNeed);
    return {
      ...need,
      allocated,
      shortage: Math.max(0, remainingNeed),
      allocations,
    };
  });

  const atRisk = lots
    .filter((lot) => {
      const daysToExpiry = daysBetween(prepDate, lot.expiresOn);
      return daysToExpiry >= 0 && daysToExpiry <= warningWindow && (remainingByLot.get(lot.id) ?? 0) > EPSILON;
    })
    .map((lot) => {
      const remaining = remainingByLot.get(lot.id);
      const unitCost = lot.unitCost == null ? null : nonNegativeNumber(lot.unitCost, `Unit cost for lot ${lot.id}`);
      return {
        lotId: lot.id,
        ingredientId: lot.ingredientId,
        name: lot.name ?? lot.ingredientId,
        quantity: remaining,
        unit: lot.unit,
        expiresOn: lot.expiresOn,
        daysToExpiry: daysBetween(prepDate, lot.expiresOn),
        estimatedValue: unitCost == null ? null : remaining * unitCost,
      };
    })
    .sort((a, b) => a.expiresOn.localeCompare(b.expiresOn) || a.name.localeCompare(b.name));

  return {
    prepDate,
    totalOrders,
    ingredients,
    atRisk,
    shortageCount: ingredients.filter((item) => item.shortage > EPSILON).length,
    estimatedRiskValue: atRisk.some((item) => item.estimatedValue == null)
      ? null
      : atRisk.reduce((sum, item) => sum + item.estimatedValue, 0),
  };
}

export function formatQuantity(value) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value);
}

export function formatRupees(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}
