import { buildPrepPlan, formatQuantity, formatRupees } from "./src/planner.js";
import { createDemoState, DEMO_PROFILES, getTomorrow } from "./src/demo-data.js";

const STORAGE_KEY = "prepmitra-workspaces-v1";
const profileButtons = [...document.querySelectorAll("[data-profile]")];
const orderList = document.querySelector("#order-list");
const stockList = document.querySelector("#stock-list");
const prepDateInput = document.querySelector("#prep-date");
const warningDaysInput = document.querySelector("#warning-days");
const liveRegion = document.querySelector("#live-message");
let activeProfile = "bakery";
let workspaces = loadWorkspaces();
let plan;

function loadWorkspaces() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") {
      return Object.fromEntries(Object.keys(DEMO_PROFILES).map((id) => [id, saved[id] ?? createDemoState(id)]));
    }
  } catch {
    // Corrupt or unavailable local storage falls back to synthetic sample data.
  }
  return Object.fromEntries(Object.keys(DEMO_PROFILES).map((id) => [id, createDemoState(id)]));
}

function currentWorkspace() {
  return workspaces[activeProfile];
}

function saveWorkspaces() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaces));
    liveRegion.textContent = "Saved on this device.";
  } catch {
    liveRegion.textContent = "Changes are in this session only; browser storage is unavailable.";
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function formatDate(day) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(`${day}T12:00:00`));
}

function renderOrders() {
  const workspace = currentWorkspace();
  orderList.innerHTML = workspace.recipes.map((recipe) => `
    <label class="order-row" for="order-${escapeHtml(recipe.id)}">
      <span class="order-copy"><strong>${escapeHtml(recipe.name)}</strong><small>${escapeHtml(recipe.unitLabel)}</small></span>
      <span class="stepper"><button type="button" data-step="-1" data-recipe="${escapeHtml(recipe.id)}" aria-label="Remove one ${escapeHtml(recipe.name)}">−</button><input id="order-${escapeHtml(recipe.id)}" type="number" min="0" step="1" inputmode="numeric" value="${Number(workspace.orders[recipe.id] ?? 0)}" aria-label="${escapeHtml(recipe.name)} order count"><button type="button" data-step="1" data-recipe="${escapeHtml(recipe.id)}" aria-label="Add one ${escapeHtml(recipe.name)}">+</button></span>
    </label>`).join("");
  orderList.querySelectorAll("input").forEach((input) => input.addEventListener("change", () => {
    const recipeId = input.id.replace("order-", "");
    const value = Math.max(0, Math.trunc(Number(input.value) || 0));
    currentWorkspace().orders[recipeId] = value;
    input.value = String(value);
    saveWorkspaces();
    renderPlan();
  }));
  orderList.querySelectorAll("[data-step]").forEach((button) => button.addEventListener("click", () => {
    const recipeId = button.dataset.recipe;
    currentWorkspace().orders[recipeId] = Math.max(0, Number(currentWorkspace().orders[recipeId] ?? 0) + Number(button.dataset.step));
    saveWorkspaces();
    renderOrders();
    renderPlan();
  }));
}

function renderStock() {
  const workspace = currentWorkspace();
  const grouped = new Map();
  for (const lot of workspace.lots) {
    const items = grouped.get(lot.ingredientId) ?? [];
    items.push(lot);
    grouped.set(lot.ingredientId, items);
  }
  stockList.innerHTML = [...grouped.values()].flat().sort((a, b) => a.name.localeCompare(b.name) || a.expiresOn.localeCompare(b.expiresOn)).map((lot) => `
    <div class="stock-row" data-lot="${escapeHtml(lot.id)}">
      <span class="stock-name"><strong>${escapeHtml(lot.name)}</strong><small>Batch · ${escapeHtml(lot.id)}</small></span>
      <label class="sr-only" for="qty-${escapeHtml(lot.id)}">${escapeHtml(lot.name)} stock quantity in ${escapeHtml(lot.unit)}</label>
      <span class="stock-quantity"><input id="qty-${escapeHtml(lot.id)}" data-stock="quantity" type="number" min="0" step="1" value="${Number(lot.quantity)}"><small>${escapeHtml(lot.unit)}</small></span>
      <label class="sr-only" for="expiry-${escapeHtml(lot.id)}">${escapeHtml(lot.name)} expiry date</label>
      <input id="expiry-${escapeHtml(lot.id)}" data-stock="expiresOn" type="date" value="${escapeHtml(lot.expiresOn)}" aria-label="${escapeHtml(lot.name)} expiry date">
    </div>`).join("");
  stockList.querySelectorAll("input").forEach((input) => input.addEventListener("change", () => {
    const row = input.closest("[data-lot]");
    const lot = currentWorkspace().lots.find((entry) => entry.id === row.dataset.lot);
    if (input.dataset.stock === "quantity") {
      lot.quantity = Math.max(0, Number(input.value) || 0);
      input.value = String(lot.quantity);
    } else {
      lot.expiresOn = input.value;
    }
    saveWorkspaces();
    renderPlan();
  }));
}

function renderRisk(planResult) {
  const riskList = document.querySelector("#risk-list");
  if (planResult.atRisk.length === 0) {
    riskList.innerHTML = '<div class="empty-state"><span class="empty-icon">✓</span><div><strong>Nothing close to expiry</strong><p>No leftover batches expire in the selected window.</p></div></div>';
    return;
  }
  riskList.innerHTML = planResult.atRisk.map((item) => `
    <article class="risk-row"><span class="risk-mark">!</span><span class="risk-copy"><strong>${escapeHtml(item.name)} · ${formatQuantity(item.quantity)} ${escapeHtml(item.unit)}</strong><small>Expires ${formatDate(item.expiresOn)}${item.daysToExpiry === 0 ? " · today" : ` · in ${item.daysToExpiry} day${item.daysToExpiry === 1 ? "" : "s"}`}</small></span><strong class="risk-value">${item.estimatedValue == null ? "—" : formatRupees(item.estimatedValue)}</strong></article>`).join("");
}

function renderPrepList(planResult) {
  const prepList = document.querySelector("#prep-list");
  if (planResult.ingredients.length === 0) {
    prepList.innerHTML = '<div class="empty-state"><span class="empty-icon">＋</span><div><strong>Add tomorrow’s order counts</strong><p>Your ingredient prep list will appear here.</p></div></div>';
    return;
  }
  prepList.innerHTML = planResult.ingredients.map((item) => {
    const allocatedLots = item.allocations.map((part) => {
      const batch = currentWorkspace().lots.find((lot) => lot.id === part.lotId);
      return `${formatQuantity(part.quantity)} ${escapeHtml(item.unit)} from ${escapeHtml(batch?.name ?? item.name)} · expires ${formatDate(part.expiresOn)}`;
    });
    const status = item.shortage > 0
      ? `<span class="need-status shortage">Short ${formatQuantity(item.shortage)} ${escapeHtml(item.unit)}</span>`
      : '<span class="need-status covered">Covered</span>';
    return `<article class="prep-row"><div class="prep-top"><span class="ingredient-dot"></span><span class="prep-name"><strong>${escapeHtml(item.name)}</strong><small>${formatQuantity(item.required)} ${escapeHtml(item.unit)} needed</small></span>${status}</div>${allocatedLots.length ? `<p class="allocation-note">${allocatedLots.join("<br>")}</p>` : ""}</article>`;
  }).join("");
}

function renderPlan() {
  const workspace = currentWorkspace();
  try {
    plan = buildPrepPlan({
      prepDate: prepDateInput.value,
      warningDays: Number(warningDaysInput.value),
      recipes: workspace.recipes,
      orders: workspace.orders,
      lots: workspace.lots,
    });
  } catch (error) {
    document.querySelector("#prep-list").innerHTML = `<div class="error-state">${escapeHtml(error.message)}</div>`;
    return;
  }
  document.querySelector("#order-total").textContent = String(plan.totalOrders).padStart(2, "0");
  document.querySelector("#risk-total").textContent = plan.estimatedRiskValue == null ? "—" : formatRupees(plan.estimatedRiskValue);
  document.querySelector("#shortage-total").textContent = String(plan.shortageCount).padStart(2, "0");
  document.querySelector("#risk-count").textContent = String(plan.atRisk.length);
  document.querySelector("#prep-subtitle").textContent = `For ${formatDate(plan.prepDate)} · ${plan.totalOrders} ${plan.totalOrders === 1 ? "order" : "orders"}`;
  renderPrepList(plan);
  renderRisk(plan);
}

function selectProfile(profileId) {
  activeProfile = profileId;
  profileButtons.forEach((button) => {
    const selected = button.dataset.profile === profileId;
    button.setAttribute("aria-pressed", String(selected));
  });
  document.querySelector("#profile-note").textContent = DEMO_PROFILES[profileId].descriptor;
  document.querySelector("#profile-label").textContent = DEMO_PROFILES[profileId].label;
  renderOrders();
  renderStock();
  renderPlan();
}

profileButtons.forEach((button) => button.addEventListener("click", () => selectProfile(button.dataset.profile)));
prepDateInput.value = getTomorrow();
prepDateInput.addEventListener("change", renderPlan);
warningDaysInput.addEventListener("change", renderPlan);
document.querySelector("#reset-demo").addEventListener("click", () => {
  workspaces = Object.fromEntries(Object.keys(DEMO_PROFILES).map((id) => [id, createDemoState(id)]));
  saveWorkspaces();
  selectProfile(activeProfile);
  liveRegion.textContent = "Demo data restored on this device.";
});
renderStock();
renderOrders();
selectProfile(activeProfile);

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
}
