function dayOffset(offset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const bakery = {
  label: "Home bakery",
  descriptor: "Small-batch bakes, ready for tomorrow.",
  recipes: [
    {
      id: "vanilla-cupcakes",
      name: "Vanilla cupcakes",
      unitLabel: "box of 6",
      ingredients: [
        { ingredientId: "maida", name: "Maida", quantity: 210, unit: "g" },
        { ingredientId: "butter", name: "Butter", quantity: 90, unit: "g" },
        { ingredientId: "sugar", name: "Sugar", quantity: 120, unit: "g" },
        { ingredientId: "eggs", name: "Eggs", quantity: 3, unit: "pcs" },
      ],
    },
    {
      id: "brownie-box",
      name: "Fudgy brownie box",
      unitLabel: "box of 4",
      ingredients: [
        { ingredientId: "maida", name: "Maida", quantity: 80, unit: "g" },
        { ingredientId: "butter", name: "Butter", quantity: 70, unit: "g" },
        { ingredientId: "sugar", name: "Sugar", quantity: 100, unit: "g" },
        { ingredientId: "chocolate", name: "Dark chocolate", quantity: 90, unit: "g" },
      ],
    },
  ],
  orders: { "vanilla-cupcakes": 4, "brownie-box": 3 },
  lots: [
    { id: "maida-a", ingredientId: "maida", name: "Maida", quantity: 1700, unit: "g", expiresOn: dayOffset(8), unitCost: 0.06 },
    { id: "maida-b", ingredientId: "maida", name: "Maida", quantity: 1000, unit: "g", expiresOn: dayOffset(35), unitCost: 0.06 },
    { id: "butter-a", ingredientId: "butter", name: "Butter", quantity: 850, unit: "g", expiresOn: dayOffset(1), unitCost: 0.58 },
    { id: "butter-b", ingredientId: "butter", name: "Butter", quantity: 400, unit: "g", expiresOn: dayOffset(12), unitCost: 0.58 },
    { id: "sugar-a", ingredientId: "sugar", name: "Sugar", quantity: 1200, unit: "g", expiresOn: dayOffset(90), unitCost: 0.05 },
    { id: "eggs-a", ingredientId: "eggs", name: "Eggs", quantity: 16, unit: "pcs", expiresOn: dayOffset(3), unitCost: 7 },
    { id: "chocolate-a", ingredientId: "chocolate", name: "Dark chocolate", quantity: 360, unit: "g", expiresOn: dayOffset(18), unitCost: 0.72 },
  ],
};

const tiffin = {
  label: "Tiffin service",
  descriptor: "A calmer lunch prep for tomorrow.",
  recipes: [
    {
      id: "veg-thali",
      name: "Homestyle veg thali",
      unitLabel: "meal",
      ingredients: [
        { ingredientId: "rice", name: "Rice", quantity: 110, unit: "g" },
        { ingredientId: "toor-dal", name: "Toor dal", quantity: 55, unit: "g" },
        { ingredientId: "seasonal-veg", name: "Seasonal vegetables", quantity: 130, unit: "g" },
        { ingredientId: "atta", name: "Atta", quantity: 70, unit: "g" },
      ],
    },
    {
      id: "paneer-thali",
      name: "Paneer lunch box",
      unitLabel: "meal",
      ingredients: [
        { ingredientId: "rice", name: "Rice", quantity: 110, unit: "g" },
        { ingredientId: "paneer", name: "Paneer", quantity: 100, unit: "g" },
        { ingredientId: "seasonal-veg", name: "Seasonal vegetables", quantity: 90, unit: "g" },
        { ingredientId: "curd", name: "Curd", quantity: 80, unit: "g" },
      ],
    },
  ],
  orders: { "veg-thali": 14, "paneer-thali": 8 },
  lots: [
    { id: "rice-a", ingredientId: "rice", name: "Rice", quantity: 3000, unit: "g", expiresOn: dayOffset(65), unitCost: 0.07 },
    { id: "dal-a", ingredientId: "toor-dal", name: "Toor dal", quantity: 800, unit: "g", expiresOn: dayOffset(80), unitCost: 0.16 },
    { id: "veg-a", ingredientId: "seasonal-veg", name: "Seasonal vegetables", quantity: 2000, unit: "g", expiresOn: dayOffset(1), unitCost: 0.12 },
    { id: "veg-b", ingredientId: "seasonal-veg", name: "Seasonal vegetables", quantity: 1000, unit: "g", expiresOn: dayOffset(3), unitCost: 0.12 },
    { id: "atta-a", ingredientId: "atta", name: "Atta", quantity: 1500, unit: "g", expiresOn: dayOffset(50), unitCost: 0.06 },
    { id: "paneer-a", ingredientId: "paneer", name: "Paneer", quantity: 500, unit: "g", expiresOn: dayOffset(1), unitCost: 0.38 },
    { id: "curd-a", ingredientId: "curd", name: "Curd", quantity: 900, unit: "g", expiresOn: dayOffset(2), unitCost: 0.1 },
  ],
};

export const DEMO_PROFILES = { bakery, tiffin };

export function createDemoState(profileId) {
  const profile = DEMO_PROFILES[profileId] ?? bakery;
  return structuredClone(profile);
}

export function getTomorrow() {
  return dayOffset(1);
}
