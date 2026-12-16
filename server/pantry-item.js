import { randomUUID } from "node:crypto";

export const CATEGORIES = [
  "produce",
  "dairy",
  "meat-seafood",
  "pantry",
  "bakery",
  "frozen",
  "other"
];

export const UNITS = [
  "item",
  "bag",
  "bunch",
  "bottle",
  "box",
  "can",
  "carton",
  "jar",
  "pack",
  "g",
  "kg",
  "ml",
  "l"
];

export const LOCATIONS = ["pantry", "fridge", "freezer", "other"];
export const STATUSES = ["active", "used", "discarded"];

const editableFields = ["name", "category", "quantity", "unit", "location", "bestBefore", "notes"];

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validatePantryItem(input) {
  const errors = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { errors: { item: "Provide a pantry item object." } };
  }

  const unknownFields = Object.keys(input).filter((field) => !editableFields.includes(field));
  if (unknownFields.length) errors.item = "The item contains unsupported fields.";

  const value = {};

  if (typeof input.name !== "string" || !input.name.trim()) errors.name = "Enter a food name.";
  else if (input.name.trim().length > 80) errors.name = "Keep the name to 80 characters or fewer.";
  else value.name = input.name.trim();

  if (!CATEGORIES.includes(input.category)) errors.category = "Choose a valid category.";
  else value.category = input.category;

  if (typeof input.quantity !== "number" || !Number.isFinite(input.quantity) || input.quantity <= 0) {
    errors.quantity = "Enter a quantity greater than zero.";
  } else if (input.quantity > 9999) {
    errors.quantity = "Quantity must be 9,999 or less.";
  } else if (Math.abs(input.quantity * 10 - Math.round(input.quantity * 10)) > 0.00001) {
    errors.quantity = "Use up to one decimal place.";
  } else {
    value.quantity = input.quantity;
  }

  if (!UNITS.includes(input.unit)) errors.unit = "Choose a valid unit.";
  else value.unit = input.unit;

  if (!LOCATIONS.includes(input.location)) errors.location = "Choose a valid storage location.";
  else value.location = input.location;

  if (input.bestBefore == null || input.bestBefore === "") {
    errors.bestBefore = "Enter a best-before date.";
  } else if (!isValidDate(input.bestBefore)) {
    errors.bestBefore = "Enter a valid calendar date.";
  } else {
    value.bestBefore = input.bestBefore;
  }

  if (input.notes == null || input.notes === "") {
    value.notes = null;
  } else if (typeof input.notes !== "string" || input.notes.length > 240) {
    errors.notes = "Keep notes to 240 characters or fewer.";
  } else {
    value.notes = input.notes.trim() || null;
  }

  return Object.keys(errors).length ? { errors } : { value };
}

export function createPantryItem(value, now = new Date().toISOString()) {
  return {
    _id: randomUUID(),
    ...value,
    status: "active",
    createdAt: now,
    updatedAt: now
  };
}
