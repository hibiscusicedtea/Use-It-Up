"use strict";

import { suggestCategory, suggestLocation } from "./category-suggestion.js";
import { findFood, FOOD_NAME_SUGGESTIONS } from "./food-catalog.js";
import { categoryIcon, lucideIcon } from "./icons.js";
import { getLanguage, refreshAccessibleTextSize, t } from "./accessibility.js";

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
let storageMode = "loading";

const itemDialog = $("#itemDialog");
const deleteDialog = $("#deleteDialog");
const itemForm = $("#itemForm");
const foodGrid = $("#foodGrid");
const emptyState = $("#emptyState");
const welcomeCard = $("#welcomeCard");
const bannerImage = $("#bannerImage");
const bannerImagePlaceholder = $("#bannerImagePlaceholder");
const soonBannerImage = $("#soonBannerImage");
const soonBannerPlaceholder = $("#soonBannerPlaceholder");
const historyBannerImage = $("#historyBannerImage");
const historyBannerPlaceholder = $("#historyBannerPlaceholder");

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function updateBannerImageVisibility() {
  const pantryImageLoaded = bannerImage.complete && bannerImage.naturalWidth > 0;
  const soonImageLoaded = soonBannerImage.complete && soonBannerImage.naturalWidth > 0;
  const historyImageLoaded = historyBannerImage.complete && historyBannerImage.naturalWidth > 0;
  bannerImage.hidden = currentView !== "pantry" || !pantryImageLoaded;
  bannerImagePlaceholder.hidden = currentView !== "pantry" || pantryImageLoaded;
  soonBannerImage.hidden = currentView !== "soon" || !soonImageLoaded;
  soonBannerPlaceholder.hidden = currentView !== "soon" || soonImageLoaded;
  historyBannerImage.hidden = currentView !== "history" || !historyImageLoaded;
  historyBannerPlaceholder.hidden = currentView !== "history" || historyImageLoaded;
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
  if (!response.ok) throw new Error(payload?.error || t("request_failed"));
  return payload;
}

async function loadItems() {
  const status = $("#saveStatus");
  status.textContent = t("status_connecting");
  try {
    const connection = await apiRequest("/api/status");
    items = await apiRequest(ITEMS_API);
    storageMode = connection.storage === "memory" ? "memory" : "database";
    render();
  } catch (error) {
    storageMode = "unavailable";
    render();
    status.textContent = t("status_unavailable");
    showToast(error.message || t("load_failed"));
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
  return new Intl.DateTimeFormat(getLanguage() === "fr" ? "fr-CA" : "en-CA", options || { month: "short", day: "numeric" }).format(date);
}

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(getLanguage() === "fr" ? "fr-CA" : "en-CA", { month: "short", day: "numeric" }).format(date);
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
  if (days === null) return { label: t("date_none"), className: "date-badge--none" };
  if (days < 0) return { label: t("date_passed"), className: "date-badge--passed" };
  if (days === 0) return { label: t("date_today"), className: "date-badge--soon" };
  if (days <= 3) return { label: t("date_use_soon"), className: "date-badge--soon" };
  if (days <= 7) return { label: t("date_coming_up"), className: "date-badge--later" };
  return { label: t("date_plenty"), className: "date-badge--later" };
}

function isUseSoon(item) {
  const days = daysUntil(item.bestBefore);
  return item.status === "active" && days !== null && days <= 3;
}

function formatQuantity(item) {
  const amount = Number(item.quantity);
  const shown = amount.toLocaleString(getLanguage() === "fr" ? "fr-CA" : "en-CA", { maximumFractionDigits: 1 });
  const unitKey = "unit_" + item.unit + (amount === 1 ? "" : "_plural");
  return shown + " " + escapeHtml(t(unitKey));
}

function locationName(value) {
  const keys = { pantry: "location_pantry", fridge: "location_fridge", freezer: "location_freezer", other: "location_other" };
  return t(keys[value] || "location_other");
}

function categoryName(value) {
  const keys = {
    produce: "category_produce",
    dairy: "category_dairy",
    "meat-seafood": "category_meat",
    pantry: "category_pantry",
    bakery: "category_bakery",
    frozen: "category_frozen",
    other: "category_other"
  };
  return t(keys[value] || "category_other");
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
    target.innerHTML = '<div class="priority-empty">' + escapeHtml(t("priority_empty")) + '</div>';
    return;
  }

  target.innerHTML = upcoming.map((item) => {
    const dateLabel = daysUntil(item.bestBefore) < 0
      ? t("date_has_passed")
      : t("best_before_date", { date: formatDate(item.bestBefore) });
    return '<article class="priority-item">' +
      '<span class="priority-icon priority-icon--' + escapeHtml(item.category) + '">' + categoryIcon(item.category) + '</span>' +
      '<div class="priority-copy"><span class="priority-category">' + escapeHtml(categoryName(item.category)) + '</span><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(dateLabel) + " · " + formatQuantity(item) + '</span></div>' +
      '<button type="button" data-action="edit" data-id="' + escapeHtml(item.id) + '">' + escapeHtml(t("edit")) + '</button>' +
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
    ? { label: t(item.status === "used" ? "marked_used" : "marked_discarded"), className: item.status === "used" ? "date-badge--used" : "date-badge--discarded" }
    : dateStatus(item);
  const dateCopy = historic
    ? '<div class="status-line"><span class="status-dot status-dot--' + escapeHtml(item.status) + '"></span>' +
      escapeHtml(t(item.status === "used" ? "marked_used_on" : "marked_discarded_on", { date: formatDateTime(item.updatedAt) })) + '</div>'
    : item.bestBefore
      ? '<p class="food-card__date-text">' + escapeHtml(t("best_before_date", { date: formatDate(item.bestBefore, { month: "long", day: "numeric", year: "numeric" }) })) + '</p>'
      : '<p class="food-card__date-text">' + escapeHtml(t("no_date_reminder")) + '</p>';
  const actions = historic
    ? '<button class="card-action card-action--primary" type="button" data-action="restore" data-id="' + escapeHtml(item.id) + '">' + escapeHtml(t("restore")) + '</button>' +
      '<button class="card-action card-action--danger" type="button" data-action="delete" data-id="' + escapeHtml(item.id) + '">' + escapeHtml(t("delete")) + '</button>'
    : '<button class="card-action" type="button" data-action="edit" data-id="' + escapeHtml(item.id) + '">' + escapeHtml(t("edit")) + '</button>' +
      '<button class="card-action card-action--primary" type="button" data-action="used" data-id="' + escapeHtml(item.id) + '">' + escapeHtml(t("mark_used")) + '</button>' +
      '<button class="card-action card-action--danger" type="button" data-action="discarded" data-id="' + escapeHtml(item.id) + '">' + escapeHtml(t("discard")) + '</button>' +
      '<button class="card-action card-action--danger" type="button" data-action="delete" data-id="' + escapeHtml(item.id) + '">' + escapeHtml(t("delete")) + '</button>';

  return '<article class="food-card" data-item-id="' + escapeHtml(item.id) + '">' +
    '<div class="food-card__top">' +
      '<span class="food-mark food-mark--' + escapeHtml(item.category) + '" aria-hidden="true">' + categoryIcon(item.category) + '</span>' +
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
      crumb: t("breadcrumb_pantry"),
      title: t("my_pantry"),
      description: "",
      bannerLead: t("banner_pantry_lead"),
      bannerAccent: t("banner_pantry_accent"),
      bannerDescription: t("banner_pantry_description")
    },
    soon: {
      crumb: t("nav_soon"),
      title: t("view_soon_title"),
      description: t("view_soon_description"),
      bannerLead: t("banner_soon_lead"),
      bannerAccent: t("banner_soon_accent"),
      bannerDescription: t("banner_soon_description")
    },
    history: {
      crumb: t("nav_history"),
      title: t("view_history_title"),
      description: t("view_history_description"),
      bannerLead: t("banner_history_lead"),
      bannerAccent: t("banner_history_accent"),
      bannerDescription: t("banner_history_description")
    }
  }[currentView];

  welcomeCard.classList.toggle("welcome-card--pantry", currentView === "pantry");
  welcomeCard.classList.toggle("welcome-card--soon", currentView === "soon");
  welcomeCard.classList.toggle("welcome-card--history", currentView === "history");
  $("#welcomeHeadingLead").textContent = copy.bannerLead;
  $("#welcomeHeadingAccent").textContent = copy.bannerAccent;
  $("#welcomeDescription").textContent = copy.bannerDescription;
  $("#breadcrumbView").textContent = copy.crumb;
  $("#viewTitle").textContent = copy.title;
  $("#viewDescription").textContent = copy.description;
  $("#viewDescription").hidden = !copy.description;
  $("#prioritySection").hidden = currentView === "history";
  $("#openAddFromList").hidden = currentView === "history";

  $("#emptyTitle").textContent = t(currentView === "history"
    ? "empty_history_title"
    : currentView === "soon"
      ? "empty_soon_title"
      : "empty_pantry_title");
  $("#emptyText").textContent = t(currentView === "history"
    ? "empty_history_text"
    : currentView === "soon"
      ? "empty_soon_text"
      : "empty_pantry_text");
  $("#emptyAddButton").hidden = currentView !== "pantry";
  $$("[data-summary-view]").forEach((card) => {
    const selected = card.dataset.summaryView === currentView;
    card.classList.toggle("stat-card--current", selected);
    card.classList.toggle("stat-card--current-" + card.dataset.summaryView, selected);
    card.setAttribute("aria-pressed", String(selected));
  });
  updateBannerImageVisibility();
}

function render() {
  updateSummary();
  updateViewCopy();
  renderPriorityList();
  const results = filteredItems();
  foodGrid.innerHTML = results.map(renderFoodCard).join("");
  foodGrid.hidden = results.length === 0;
  emptyState.hidden = results.length !== 0;
  $("#resultsCount").textContent = t(results.length === 1 ? "results_one" : "results_many", { count: results.length });
  $("#saveStatus").textContent = t({
    loading: "status_connecting",
    memory: "status_demo",
    database: "status_saved",
    unavailable: "status_unavailable"
  }[storageMode]);

  const hasFilters = $("#searchInput").value.trim() !== "" || $("#categoryFilter").value !== "" || $("#locationFilter").value !== "";
  $("#clearFilters").hidden = !hasFilters;
  const storageNoteKey = {
    loading: "storage_loading",
    memory: "storage_preview",
    database: "storage_saved",
    unavailable: "storage_unavailable"
  }[storageMode];
  $("#storageNote").textContent = t(storageNoteKey);
  refreshAccessibleTextSize();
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
    $("#formErrorSummary").textContent = t("form_error_summary");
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
    ? t("category_suggested", { category: categoryName(category) })
    : name
      ? t("category_no_match")
      : t("category_default");
  updateLocationSuggestion(category);
}

function updateLocationSuggestion(category) {
  if (locationManuallySelected) return;
  const location = suggestLocation(category);
  itemForm.elements.location.value = location;
  $("#locationSuggestion").textContent = category === "other"
    ? t("location_default")
    : t("location_suggested", { location: locationName(location) });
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
      $("#categorySuggestion").textContent = t("category_filled", { category: categoryName(food.category) });
    }
    if (!locationManuallySelected) {
      itemForm.elements.location.value = food.location;
      $("#locationSuggestion").textContent = t("location_filled", { location: locationName(food.location) });
    }
    if (!quantityManuallyChanged) itemForm.elements.quantity.value = String(food.quantity);
    if (!unitManuallyChanged) itemForm.elements.unit.value = food.unit;
    if (!bestBeforeManuallyChanged) {
      itemForm.elements.bestBefore.value = estimatedDate(food.bestBeforeDays);
      $("#bestBeforeHelp").textContent = t("date_estimate", { days: food.bestBeforeDays });
    }
    lastAutoFilledFood = food;
    return;
  }

  if (lastAutoFilledFood) {
    if (!quantityManuallyChanged) itemForm.elements.quantity.value = "1";
    if (!unitManuallyChanged) itemForm.elements.unit.value = "item";
    if (!bestBeforeManuallyChanged) itemForm.elements.bestBefore.value = "";
    $("#bestBeforeHelp").textContent = t("date_enter");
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
  if (!data.name.trim()) errors.name = t("error_food_name");
  else if (data.name.trim().length > 80) errors.name = t("error_name_length");
  if (!Object.prototype.hasOwnProperty.call(CATEGORIES, data.category)) errors.category = t("error_category");
  if (!Number.isFinite(data.quantity) || data.quantity <= 0) errors.quantity = t("error_quantity_positive");
  else if (data.quantity > 9999) errors.quantity = t("error_quantity_max");
  else if (Math.abs(data.quantity * 10 - Math.round(data.quantity * 10)) > 0.00001) errors.quantity = t("error_quantity_decimal");
  if (!UNITS.includes(data.unit)) errors.unit = t("error_unit");
  if (!Object.prototype.hasOwnProperty.call(LOCATIONS, data.location)) errors.location = t("error_location");
  if (!data.bestBefore) errors.bestBefore = t("error_date_required");
  else if (!validISODate(data.bestBefore)) errors.bestBefore = t("error_date_invalid");
  if (data.notes.length > 240) errors.notes = t("error_notes_length");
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
  $("#categorySuggestion").textContent = t("category_default");
  $("#locationSuggestion").textContent = t("location_default");
  $("#bestBeforeHelp").textContent = t("best_required_help");
  $("#dialogDescription").textContent = t("form_intro");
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
    $("#categorySuggestion").textContent = t("category_saved");
    $("#locationSuggestion").textContent = t("location_saved");
    $("#bestBeforeHelp").textContent = t("date_saved");
    $("#dialogTitle").textContent = t("edit_food_item");
    $("#dialogKicker").textContent = t("update_record");
    $("#saveItemButton").textContent = t("save_changes");
    $("#itemId").value = existing.id;
    itemForm.elements.name.value = existing.name;
    itemForm.elements.category.value = existing.category;
    itemForm.elements.quantity.value = String(existing.quantity);
    itemForm.elements.unit.value = existing.unit;
    itemForm.elements.location.value = existing.location;
    itemForm.elements.bestBefore.value = existing.bestBefore || "";
    itemForm.elements.notes.value = existing.notes || "";
  } else {
    $("#dialogTitle").textContent = t("add_pantry_item");
    $("#dialogKicker").textContent = t("pantry_record");
    $("#saveItemButton").textContent = t("save_item");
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
    showToast(error.message || t("save_failed"));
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
  showToast(t(recordId ? "toast_updated" : "toast_added"));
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
    showToast(error.message || t("update_failed"));
    return;
  }
  render();
  showToast(t(status === "used" ? "toast_used" : "toast_discarded"));
}

async function restoreItem(id) {
  try {
    const updatedItem = await apiRequest(ITEMS_API + "/" + encodeURIComponent(id), {
      method: "PATCH",
      body: { status: "active" }
    });
    items = items.map((item) => item.id === updatedItem.id ? updatedItem : item);
  } catch (error) {
    showToast(error.message || t("restore_failed"));
    return;
  }
  setView("pantry");
  showToast(t("toast_restored"));
}

function requestDelete(id) {
  const item = items.find((record) => record.id === id);
  if (!item) return;
  pendingDeleteId = id;
  $("#deleteMessage").textContent = t("delete_message_named", { name: item.name });
  deleteDialog.showModal();
}

async function deleteItem() {
  if (!pendingDeleteId) return;
  try {
    await apiRequest(ITEMS_API + "/" + encodeURIComponent(pendingDeleteId), { method: "DELETE" });
    items = items.filter((item) => item.id !== pendingDeleteId);
  } catch (error) {
    showToast(error.message || t("delete_failed"));
    return;
  }
  pendingDeleteId = null;
  if (deleteDialog.open) deleteDialog.close();
  render();
  showToast(t("toast_deleted"));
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
  if (!window.confirm(t("confirm_reset"))) return;
  try {
    items = await apiRequest(ITEMS_API + "/reset-demo", { method: "POST" });
  } catch (error) {
    showToast(error.message || t("reset_failed"));
    return;
  }
  setView("pantry");
  showToast(t("toast_reset"));
}

function wireEvents() {
  window.addEventListener("useitup:languagechange", render);
  [bannerImage, soonBannerImage, historyBannerImage].forEach((image) => {
    image.addEventListener("load", updateBannerImageVisibility);
    image.addEventListener("error", updateBannerImageVisibility);
  });
  updateBannerImageVisibility();
  $("#pantryStatSymbol").innerHTML = lucideIcon("package");
  $("#soonStatSymbol").innerHTML = lucideIcon("clock");
  $("#historyStatSymbol").innerHTML = lucideIcon("check");
  $("#emptyMark").innerHTML = lucideIcon("package");
  $$(".nav-link").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
  $$("[data-summary-view]").forEach((card) => {
    card.addEventListener("click", () => setView(card.dataset.summaryView));
    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      setView(card.dataset.summaryView);
    });
  });
  $$("[data-view]").forEach((button) => {
    if (button.classList.contains("nav-link")) return;
    button.addEventListener("click", () => setView(button.dataset.view));
  });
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
      $("#bestBeforeHelp").textContent = t("date_manual");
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
      $("#bestBeforeHelp").textContent = t("date_manual");
    }
    if (name === "category" && event.target.value) {
      categoryManuallySelected = true;
      $("#categorySuggestion").textContent = t("category_selected", { category: categoryName(event.target.value) });
      updateLocationSuggestion(event.target.value);
    }
    if (name === "location" && event.target.value) {
      locationManuallySelected = true;
      $("#locationSuggestion").textContent = t("location_selected", { location: locationName(event.target.value) });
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
