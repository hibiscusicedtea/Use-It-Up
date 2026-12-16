import test from "node:test";
import assert from "node:assert/strict";
import { createPantryItem, validatePantryItem } from "./pantry-item.js";

const validItem = {
  name: "  Baby spinach ",
  category: "produce",
  quantity: 1.5,
  unit: "bag",
  location: "fridge",
  bestBefore: "2026-12-10",
  notes: "  Use in pasta  "
};

test("valid pantry input is normalized for storage", () => {
  const result = validatePantryItem(validItem);
  assert.deepEqual(result.value, {
    name: "Baby spinach",
    category: "produce",
    quantity: 1.5,
    unit: "bag",
    location: "fridge",
    bestBefore: "2026-12-10",
    notes: "Use in pasta"
  });
});

test("invalid dates, unsupported values, and excessive precision are rejected", () => {
  const result = validatePantryItem({
    ...validItem,
    bestBefore: "2026-02-30",
    quantity: 1.25,
    location: "garage"
  });
  assert.ok(result.errors.bestBefore);
  assert.ok(result.errors.quantity);
  assert.ok(result.errors.location);
});

test("best-before date is required", () => {
  for (const bestBefore of [undefined, ""]) {
    const item = { ...validItem };
    if (bestBefore === undefined) delete item.bestBefore;
    else item.bestBefore = bestBefore;
    assert.ok(validatePantryItem(item).errors.bestBefore);
  }
});

test("server rejects client-supplied IDs and other unsupported fields", () => {
  const result = validatePantryItem({ ...validItem, id: "client-id" });
  assert.ok(result.errors.item);
});

test("server creates IDs, active status, and timestamps", () => {
  const { value } = validatePantryItem(validItem);
  const item = createPantryItem(value, "2026-12-10T12:00:00.000Z");
  assert.match(item._id, /^[0-9a-f-]{36}$/i);
  assert.equal(item.status, "active");
  assert.equal(item.createdAt, item.updatedAt);
});
