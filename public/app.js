"use strict";

import { suggestCategory, suggestLocation } from "./category-suggestion.js";
import { findFood, FOOD_NAME_SUGGESTIONS } from "./food-catalog.js";

const ITEMS_API = "/api/items";

const CATEGORIES = {
  produce: "Produce",
  dairy: "Dairy & eggs",
  "meat-seafood": "Meat & seafood",
  pantry: "Pantry staples",
  bakery: "Bakery",
  frozen: "Frozen",
  other: "Other"
};

const LOCATIONS = {
  pantry: "Pantry",
  fridge: "Fridge",
  freezer: "Freezer",
  other: "Other"
};

const UNITS = ["item", "bag", "bunch", "bottle", "box", "can", "carton", "jar", "pack", "g", "kg", "ml", "l"];
const STATUSES = ["active", "used", "discarded"];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

let items = [];
let currentView = "pantry";
let pendingDeleteId = null;
let toastTimer = null;
let categoryManuallySelected = false;
let locationManuallySelected = false;
let quantityManuallyChanged = false;
let unitManuallyChanged = false;
let bestBeforeManuallyChanged = false;
let lastAutoFilledFood = null;

const itemDialog = $("#itemDialog");
const deleteDialog = $("#deleteDialog");
const itemForm = $("#itemForm");
const foodGrid = $("#foodGrid");
const emptyState = $("#emptyState");
const bannerImage = $("#bannerImage");
const bannerImagePlaceholder = $("#bannerImagePlaceholder");

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function updateBannerImageVisibility() {
  const imageLoaded = bannerImage.complete && bannerImage.naturalWidth > 0;
  bannerImage.hidden = !imageLoaded;
  bannerImagePlaceholder.hidden = imageLoaded;
}

async function apiRequest(url, { method = "GET", body } = {}) {
  const response = await fetch(url, {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (response.status === 204) return null;
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error(`Unexpected server response for ${method} ${url} (HTTP ${response.status}). Check the deployed API routes.`);
  }
  const payload = await response.json();
  if (!response.ok) throw new Error(payload?.error || "The pantry request could not be completed.");
  return payload;
}

async function loadItems() {
  const status = $("#saveStatus");
  status.textContent = "Connecting to pantry database";
  try {
    const connection = await apiRequest("/api/status");
    items = await apiRequest(ITEMS_API);
    status.textContent = connection.storage === "memory"
      ? "Demo memory (not saved)"
      : "Saved to pantry database";
    $("#storageNote").textContent = connection.storage === "memory"
      ? "Preview data resets when the server stops"
      : "Your list is stored in the pantry database";
    render();
  } catch (error) {
    status.textContent = "Database unavailable";
    showToast(error.message || "Could not load pantry items.");
  }
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDate(value, options) {
  if (!value) return "";
  const date = new Date(value + "T12:00:00");
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", options || { month: "short", day: "numeric" }).format(date);
}

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric" }).format(date);
}

function daysUntil(value) {
  if (!value) return null;
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const target = new Date(value + "T12:00:00");
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function dateStatus(item) {
  const days = daysUntil(item.bestBefore);
  if (days === null) return { label: "No date added", className: "date-badge--none" };
  if (days < 0) return { label: "Check this date", className: "date-badge--passed" };
  if (days === 0) return { label: "Best before today", className: "date-badge--soon" };
  if (days <= 3) return { label: "Use soon", className: "date-badge--soon" };
  if (days <= 7) return { label: "Coming up", className: "date-badge--later" };
  return { label: "Plenty of time", className: "date-badge--later" };
}

function isUseSoon(item) {
  const days = daysUntil(item.bestBefore);
  return item.status === "active" && days !== null && days <= 3;
}

function formatQuantity(item) {
  const amount = Number(item.quantity);
  const shown = Number.isInteger(amount) ? String(amount) : String(Number(amount.toFixed(1)));
  return shown + " " + escapeHtml(item.unit);
}

function locationName(value) {
  return LOCATIONS[value] || "Other";
}

function categoryName(value) {
  return CATEGORIES[value] || "Other";
}

function categoryInitial(value) {
  const label = categoryName(value);
  return label.charAt(0);
}

function setView(view) {
  if (!["pantry", "soon", "history"].includes(view)) return;
  currentView = view;
  $$(".nav-link").forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  render();
}

function updateSummary() {
  const active = items.filter((item) => item.status === "active");
  const soon = active.filter(isUseSoon);
  const weekAgo = Date.now() - 7 * 86400000;
  const usedThisWeek = items.filter((item) => item.status === "used" && new Date(item.updatedAt).getTime() >= weekAgo).length;

  $("#activeCount").textContent = String(active.length);
  $("#soonCount").textContent = String(soon.length);
  $("#usedWeekCount").textContent = String(usedThisWeek);
  $("#pantryNavCount").textContent = String(active.length);
  $("#soonNavCount").textContent = String(soon.length);
}

function renderPriorityList() {
  const target = $("#priorityList");
  const upcoming = items
    .filter((item) => item.status === "active" && item.bestBefore && daysUntil(item.bestBefore) <= 3)
    .sort((a, b) => String(a.bestBefore).localeCompare(String(b.bestBefore)))
    .slice(0, 3);

  if (upcoming.length === 0) {
    target.innerHTML = '<div class="priority-empty">Nothing needs your attention right now. Your use-soon list will appear here when you add dates.</div>';
    return;
  }

  target.innerHTML = upcoming.map((item) => {
    const dateLabel = daysUntil(item.bestBefore) < 0 ? "Date has passed" : "Best before " + formatDate(item.bestBefore);
    return '<article class="priority-item">' +
      '<span class="priority-icon">' + escapeHtml(categoryInitial(item.category)) + '</span>' +
      '<div class="priority-copy"><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(dateLabel) + " · " + formatQuantity(item) + '</span></div>' +
      '<button type="button" data-action="edit" data-id="' + escapeHtml(item.id) + '">Edit</button>' +
    '</article>';
  }).join("");
}

function filteredItems() {
  let results;
  if (currentView === "history") results = items.filter((item) => item.status !== "active");
  else results = items.filter((item) => item.status === "active");

  if (currentView === "soon") results = results.filter(isUseSoon);

  const query = $("#searchInput").value.trim().toLocaleLowerCase();
  const category = $("#categoryFilter").value;
  const location = $("#locationFilter").value;

  if (query) {
    results = results.filter((item) => [item.name, item.notes, categoryName(item.category), locationName(item.location)]
      .join(" ").toLocaleLowerCase().includes(query));
  }
  if (category) results = results.filter((item) => item.category === category);
  if (location) results = results.filter((item) => item.location === location);

  const sort = currentView === "soon" ? "date" : $("#sortSelect").value;
  if (sort === "name") results.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === "newest" || currentView === "history") results.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  else results.sort((a, b) => {
    if (!a.bestBefore && !b.bestBefore) return a.name.localeCompare(b.name);
    if (!a.bestBefore) return 1;
    if (!b.bestBefore) return -1;
    return a.bestBefore.localeCompare(b.bestBefore);
  });
  return results;
}

function renderFoodCard(item) {
  const historic = item.status !== "active";
  const status = historic
    ? { label: item.status === "used" ? "Used" : "Discarded", className: item.status === "used" ? "date-badge--used" : "date-badge--discarded" }
    : dateStatus(item);
  const dateCopy = historic
    ? '<div class="status-line"><span class="status-dot status-dot--' + escapeHtml(item.status) + '"></span>' +
      escapeHtml((item.status === "used" ? "Marked used " : "Marked discarded ") + formatDateTime(item.updatedAt)) + '</div>'
    : item.bestBefore
      ? '<p class="food-card__date-text">Best before ' + escapeHtml(formatDate(item.bestBefore, { month: "long", day: "numeric", year: "numeric" })) + '</p>'
      : '<p class="food-card__date-text">Add a date if you want a reminder in your list.</p>';
  const actions = historic
    ? '<button class="card-action card-action--primary" type="button" data-action="restore" data-id="' + escapeHtml(item.id) + '">Restore</button>' +
      '<button class="card-action card-action--danger" type="button" data-action="delete" data-id="' + escapeHtml(item.id) + '">Delete</button>'
    : '<button class="card-action" type="button" data-action="edit" data-id="' + escapeHtml(item.id) + '">Edit</button>' +
      '<button class="card-action card-action--primary" type="button" data-action="used" data-id="' + escapeHtml(item.id) + '">Mark used</button>' +
      '<button class="card-action card-action--danger" type="button" data-action="discarded" data-id="' + escapeHtml(item.id) + '">Discard</button>' +
      '<button class="card-action card-action--danger" type="button" data-action="delete" data-id="' + escapeHtml(item.id) + '">Delete</button>';

  return '<article class="food-card" data-item-id="' + escapeHtml(item.id) + '">' +
    '<div class="food-card__top">' +
      '<span class="food-mark food-mark--' + escapeHtml(item.category) + '" aria-hidden="true">' + escapeHtml(categoryInitial(item.category)) + '</span>' +
      '<div class="food-card__title"><p class="food-card__category">' + escapeHtml(categoryName(item.category)) + '</p><h3 title="' + escapeHtml(item.name) + '">' + escapeHtml(item.name) + '</h3></div>' +
      '<span class="date-badge ' + status.className + '">' + escapeHtml(status.label) + '</span>' +
    '</div>' +
    '<div class="food-card__details">' +
      '<span class="meta-chip">' + formatQuantity(item) + '</span>' +
      '<span class="meta-chip">' + escapeHtml(locationName(item.location)) + '</span>' +
    '</div>' +
    (item.notes ? '<p class="food-card__note">' + escapeHtml(item.notes) + '</p>' : '') +
    dateCopy +
    '<div class="food-card__actions">' + actions + '</div>' +
  '</article>';
}

function updateViewCopy() {
  const copy = {
    pantry: {
      crumb: "Pantry",
      title: "My pantry",
      description: ""
    },
    soon: {
      crumb: "Use soon",
      title: "Use these soon",
      description: "Check items with a best-before date coming up or passed."
    },
    history: {
      crumb: "Food history",
      title: "Food history",
      description: "Used or discarded items. Restore one if needed."
    }
  }[currentView];

  $("#breadcrumbView").textContent = copy.crumb;
  $("#viewTitle").textContent = copy.title;
  $("#viewDescription").textContent = copy.description;
  $("#viewDescription").hidden = !copy.description;
  $("#prioritySection").hidden = currentView === "history";
  $("#openAddFromList").hidden = currentView === "history";

  $("#emptyTitle").textContent = currentView === "history"
    ? "Your food history is empty."
    : currentView === "soon"
      ? "Nothing is on your use-soon list."
      : "Your pantry is ready for its first item.";
  $("#emptyText").textContent = currentView === "history"
    ? "When you mark food as used or discarded, it will appear here."
    : currentView === "soon"
      ? "Items with a best-before date within the next three days will show here."
      : "Add an item to start tracking food and dates.";
  $("#emptyAddButton").hidden = currentView !== "pantry";
}

function render() {
  updateSummary();
  updateViewCopy();
  renderPriorityList();
  const results = filteredItems();
  foodGrid.innerHTML = results.map(renderFoodCard).join("");
  foodGrid.hidden = results.length === 0;
  emptyState.hidden = results.length !== 0;
  $("#resultsCount").textContent = results.length + (results.length === 1 ? " item" : " items");

  const hasFilters = $("#searchInput").value.trim() !== "" || $("#categoryFilter").value !== "" || $("#locationFilter").value !== "";
  $("#clearFilters").hidden = !hasFilters;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2700);
}

function clearValidation() {
  const fields = ["name", "category", "quantity", "unit", "location", "bestBefore", "notes"];
  fields.forEach((name) => {
    const field = itemForm.elements[name];
    const error = $("#" + name + "Error");
    if (field) field.removeAttribute("aria-invalid");
    if (error) error.textContent = "";
  });
  $("#formErrorSummary").hidden = true;
}

function setValidationErrors(errors) {
  clearValidation();
  const names = Object.keys(errors);
  names.forEach((name) => {
    const field = itemForm.elements[name];
    const error = $("#" + name + "Error");
    if (field) field.setAttribute("aria-invalid", "true");
    if (error) error.textContent = errors[name];
  });
  if (names.length) {
    $("#formErrorSummary").hidden = false;
    const first = itemForm.elements[names[0]];
    if (first) first.focus();
  }
}

function validISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00");
  return !Number.isNaN(date.getTime()) && localDateString(date) === value;
}

function updateCategorySuggestion() {
  if (categoryManuallySelected) return;
  const name = itemForm.elements.name.value.trim();
  const suggestedCategory = suggestCategory(name);
  const category = suggestedCategory || "other";
  itemForm.elements.category.value = category;
  $("#categorySuggestion").textContent = suggestedCategory
    ? "Suggested: " + categoryName(category) + ". Change if needed."
    : name
      ? "No match. Other is selected; change if needed."
      : "Type a name for a category suggestion. Other is selected by default.";
  updateLocationSuggestion(category);
}

function updateLocationSuggestion(category) {
  if (locationManuallySelected) return;
  const location = suggestLocation(category);
  itemForm.elements.location.value = location;
  $("#locationSuggestion").textContent = category === "other"
    ? "Default: Pantry. Change if needed."
    : "Suggested: " + locationName(location) + ". Change if needed.";
}

function estimatedDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

function updateFoodNameDetails() {
  const name = itemForm.elements.name.value.trim();
  updateCategorySuggestion();
  const food = findFood(name);
  if (food) {
    if (!categoryManuallySelected) {
      itemForm.elements.category.value = food.category;
      $("#categorySuggestion").textContent = "Filled from food list: " + categoryName(food.category) + ". Change if needed.";
    }
    if (!locationManuallySelected) {
      itemForm.elements.location.value = food.location;
      $("#locationSuggestion").textContent = "Filled from food list: " + locationName(food.location) + ". Change if needed.";
    }
    if (!quantityManuallyChanged) itemForm.elements.quantity.value = String(food.quantity);
    if (!unitManuallyChanged) itemForm.elements.unit.value = food.unit;
    if (!bestBeforeManuallyChanged) {
      itemForm.elements.bestBefore.value = estimatedDate(food.bestBeforeDays);
      $("#bestBeforeHelp").textContent = "Typical estimate only: about " + food.bestBeforeDays + " days from today. Check the package label and adjust.";
    }
    lastAutoFilledFood = food;
    return;
  }

  if (lastAutoFilledFood) {
    if (!quantityManuallyChanged) itemForm.elements.quantity.value = "1";
    if (!unitManuallyChanged) itemForm.elements.unit.value = "item";
    if (!bestBeforeManuallyChanged) itemForm.elements.bestBefore.value = "";
    $("#bestBeforeHelp").textContent = "Enter the best-before date from the package or your own estimate.";
    lastAutoFilledFood = null;
  }
}

function updateFoodNameSuggestions() {
  const names = new Map();
  [...FOOD_NAME_SUGGESTIONS, ...items.map((item) => item.name)].forEach((name) => {
    const trimmedName = name.trim();
    if (trimmedName) names.set(trimmedName.toLowerCase(), trimmedName);
  });

  const suggestions = Array.from(names.values())
    .sort((a, b) => a.localeCompare(b))
    .map((name) => {
      const option = document.createElement("option");
      option.value = name;
      return option;
    });
  $("#foodNameSuggestions").replaceChildren(...suggestions);
}

function validateForm(data) {
  const errors = {};
  if (!data.name.trim()) errors.name = "Enter a food name.";
  else if (data.name.trim().length > 80) errors.name = "Keep the name to 80 characters or fewer.";
  if (!Object.prototype.hasOwnProperty.call(CATEGORIES, data.category)) errors.category = "Choose a category.";
  if (!Number.isFinite(data.quantity) || data.quantity <= 0) errors.quantity = "Enter a quantity greater than zero.";
  else if (data.quantity > 9999) errors.quantity = "Quantity must be 9,999 or less.";
  else if (Math.abs(data.quantity * 10 - Math.round(data.quantity * 10)) > 0.00001) errors.quantity = "Use up to one decimal place.";
  if (!UNITS.includes(data.unit)) errors.unit = "Choose a unit.";
  if (!Object.prototype.hasOwnProperty.call(LOCATIONS, data.location)) errors.location = "Choose a storage location.";
  if (!data.bestBefore) errors.bestBefore = "Enter a best-before date.";
  else if (!validISODate(data.bestBefore)) errors.bestBefore = "Enter a valid calendar date.";
  if (data.notes.length > 240) errors.notes = "Keep notes to 240 characters or fewer.";
  return errors;
}

function openItemDialog(id) {
  clearValidation();
  itemForm.reset();
  updateFoodNameSuggestions();
  categoryManuallySelected = false;
  locationManuallySelected = false;
  quantityManuallyChanged = false;
  unitManuallyChanged = false;
  bestBeforeManuallyChanged = false;
  lastAutoFilledFood = null;
  $("#optionalNoteDetails").open = false;
  $("#categorySuggestion").textContent = "Type a name for a category suggestion. Other is selected by default.";
  $("#locationSuggestion").textContent = "Default: Pantry. Change if needed.";
  $("#bestBeforeHelp").textContent = "Required. A typical estimate is filled in for foods in the list.";
  itemForm.elements.quantity.value = "1";
  $("#itemId").value = "";
  const existing = id ? items.find((item) => item.id === id) : null;
  if (existing) {
    categoryManuallySelected = true;
    locationManuallySelected = true;
    quantityManuallyChanged = true;
    unitManuallyChanged = true;
    bestBeforeManuallyChanged = true;
    $("#optionalNoteDetails").open = false;
    $("#categorySuggestion").textContent = "Saved category. Change if needed.";
    $("#locationSuggestion").textContent = "Saved location. Change if needed.";
    $("#bestBeforeHelp").textContent = "Saved best-before date. Change if needed.";
    $("#dialogTitle").textContent = "Edit food item";
    $("#dialogKicker").textContent = "UPDATE PANTRY RECORD";
    $("#saveItemButton").textContent = "Save changes";
    $("#itemId").value = existing.id;
    itemForm.elements.name.value = existing.name;
    itemForm.elements.category.value = existing.category;
    itemForm.elements.quantity.value = String(existing.quantity);
    itemForm.elements.unit.value = existing.unit;
    itemForm.elements.location.value = existing.location;
    itemForm.elements.bestBefore.value = existing.bestBefore || "";
    itemForm.elements.notes.value = existing.notes || "";
  } else {
    $("#dialogTitle").textContent = "Add pantry item";
    $("#dialogKicker").textContent = "PANTRY RECORD";
    $("#saveItemButton").textContent = "Save item";
  }
  if (!itemDialog.open) itemDialog.showModal();
  window.setTimeout(() => $("#itemName").focus(), 0);
}

function closeItemDialog() {
  if (itemDialog.open) itemDialog.close();
}

async function handleFormSubmit(event) {
  event.preventDefault();
  const data = {
    name: itemForm.elements.name.value.trim(),
    category: itemForm.elements.category.value,
    quantity: Number(itemForm.elements.quantity.value),
    unit: itemForm.elements.unit.value,
    location: itemForm.elements.location.value,
    bestBefore: itemForm.elements.bestBefore.value,
    notes: itemForm.elements.notes.value.trim()
  };
  const errors = validateForm(data);
  if (Object.keys(errors).length) {
    setValidationErrors(errors);
    return;
  }

  const recordId = $("#itemId").value;
  const url = recordId ? ITEMS_API + "/" + encodeURIComponent(recordId) : ITEMS_API;
  const method = recordId ? "PUT" : "POST";
  try {
    const savedItem = await apiRequest(url, { method, body: data });
    if (recordId) {
      items = items.map((item) => item.id === savedItem.id ? savedItem : item);
    } else {
      items.unshift(savedItem);
      currentView = "pantry";
      $("#searchInput").value = "";
      $("#categoryFilter").value = "";
      $("#locationFilter").value = "";
    }
  } catch (error) {
    showToast(error.message || "Could not save this pantry item.");
    return;
  }

  closeItemDialog();
  $$(".nav-link").forEach((button) => {
    const active = button.dataset.view === "pantry";
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  render();
  showToast(recordId ? "Pantry item updated." : "Food added to your pantry.");
}

async function markStatus(id, status) {
  if (!STATUSES.includes(status) || status === "active") return;
  try {
    const updatedItem = await apiRequest(ITEMS_API + "/" + encodeURIComponent(id), {
      method: "PATCH",
      body: { status }
    });
    items = items.map((item) => item.id === updatedItem.id ? updatedItem : item);
  } catch (error) {
    showToast(error.message || "Could not update this pantry item.");
    return;
  }
  render();
  showToast(status === "used" ? "Marked as used. Nice work." : "Marked as discarded.");
}

async function restoreItem(id) {
  try {
    const updatedItem = await apiRequest(ITEMS_API + "/" + encodeURIComponent(id), {
      method: "PATCH",
      body: { status: "active" }
    });
    items = items.map((item) => item.id === updatedItem.id ? updatedItem : item);
  } catch (error) {
    showToast(error.message || "Could not restore this pantry item.");
    return;
  }
  setView("pantry");
  showToast("Item restored to your pantry.");
}

function requestDelete(id) {
  const item = items.find((record) => record.id === id);
  if (!item) return;
  pendingDeleteId = id;
  $("#deleteMessage").textContent = "“" + item.name + "” will be permanently removed from your pantry history.";
  deleteDialog.showModal();
}

async function deleteItem() {
  if (!pendingDeleteId) return;
  try {
    await apiRequest(ITEMS_API + "/" + encodeURIComponent(pendingDeleteId), { method: "DELETE" });
    items = items.filter((item) => item.id !== pendingDeleteId);
  } catch (error) {
    showToast(error.message || "Could not delete this pantry item.");
    return;
  }
  pendingDeleteId = null;
  if (deleteDialog.open) deleteDialog.close();
  render();
  showToast("Pantry record deleted.");
}

function handleGridAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = button.dataset.id;
  const action = button.dataset.action;
  if (action === "edit") openItemDialog(id);
  else if (action === "used") markStatus(id, "used");
  else if (action === "discarded") markStatus(id, "discarded");
  else if (action === "restore") restoreItem(id);
  else if (action === "delete") requestDelete(id);
}

function resetFilters() {
  $("#searchInput").value = "";
  $("#categoryFilter").value = "";
  $("#locationFilter").value = "";
  $("#sortSelect").value = "date";
  render();
}

async function resetDemoData() {
  if (!window.confirm("Replace every item in the pantry database with the original sample items?")) return;
  try {
    items = await apiRequest(ITEMS_API + "/reset-demo", { method: "POST" });
  } catch (error) {
    showToast(error.message || "Could not restore the sample pantry.");
    return;
  }
  setView("pantry");
  showToast("Sample pantry restored.");
}

function wireEvents() {
  bannerImage.addEventListener("load", updateBannerImageVisibility);
  bannerImage.addEventListener("error", updateBannerImageVisibility);
  updateBannerImageVisibility();
  $$(".nav-link").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
  $$("[data-view]").forEach((button) => {
    if (button.classList.contains("nav-link")) return;
    button.addEventListener("click", () => setView(button.dataset.view));
  });
  $("#openAddFromTop").addEventListener("click", () => openItemDialog());
  $("#openAddFromList").addEventListener("click", () => openItemDialog());
  $("#emptyAddButton").addEventListener("click", () => openItemDialog());
  $("#closeItemDialog").addEventListener("click", closeItemDialog);
  $("#cancelItemDialog").addEventListener("click", closeItemDialog);
  itemForm.addEventListener("submit", handleFormSubmit);
  itemForm.addEventListener("input", (event) => {
    const name = event.target.name;
    if (name === "name") updateFoodNameDetails();
    if (name === "quantity") quantityManuallyChanged = true;
    if (name === "unit") unitManuallyChanged = true;
    if (name === "bestBefore") {
      bestBeforeManuallyChanged = true;
      $("#bestBeforeHelp").textContent = "Date set by you. Check the package label if available.";
    }
    const error = name && $("#" + name + "Error");
    if (error) {
      error.textContent = "";
      event.target.removeAttribute("aria-invalid");
    }
    if (!itemForm.querySelector('[aria-invalid="true"]')) $("#formErrorSummary").hidden = true;
  });
  itemForm.addEventListener("change", (event) => {
    const name = event.target.name;
    if (name === "name") updateFoodNameDetails();
    if (name === "quantity") quantityManuallyChanged = true;
    if (name === "unit") unitManuallyChanged = true;
    if (name === "bestBefore") {
      bestBeforeManuallyChanged = true;
      $("#bestBeforeHelp").textContent = "Date set by you. Check the package label if available.";
    }
    if (name === "category" && event.target.value) {
      categoryManuallySelected = true;
      $("#categorySuggestion").textContent = "Selected: " + categoryName(event.target.value) + ".";
      updateLocationSuggestion(event.target.value);
    }
    if (name === "location" && event.target.value) {
      locationManuallySelected = true;
      $("#locationSuggestion").textContent = "Selected: " + locationName(event.target.value) + ".";
    }
    const error = name && $("#" + name + "Error");
    if (error) {
      error.textContent = "";
      event.target.removeAttribute("aria-invalid");
    }
  });
  foodGrid.addEventListener("click", handleGridAction);
  $("#priorityList").addEventListener("click", handleGridAction);
  $("#searchInput").addEventListener("input", render);
  $("#categoryFilter").addEventListener("change", render);
  $("#locationFilter").addEventListener("change", render);
  $("#sortSelect").addEventListener("change", render);
  $("#clearFilters").addEventListener("click", resetFilters);
  $("#resetDemoData").addEventListener("click", resetDemoData);
  $("#cancelDelete").addEventListener("click", () => {
    pendingDeleteId = null;
    deleteDialog.close();
  });
  $("#confirmDelete").addEventListener("click", deleteItem);
  deleteDialog.addEventListener("close", () => { pendingDeleteId = null; });
  itemDialog.addEventListener("click", (event) => {
    if (event.target === itemDialog) closeItemDialog();
  });
  deleteDialog.addEventListener("click", (event) => {
    if (event.target === deleteDialog) {
      pendingDeleteId = null;
      deleteDialog.close();
    }
  });
}

wireEvents();
render();
loadItems();
