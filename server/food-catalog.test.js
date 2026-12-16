import test from "node:test";
import assert from "node:assert/strict";
import { FOOD_CATALOG, FOOD_NAME_SUGGESTIONS, findFood } from "../public/food-catalog.js";

test("food names and aliases resolve to stored autofill details", () => {
  const spinach = findFood(" spinach ");
  assert.equal(spinach.name, "Baby spinach");
  assert.equal(spinach.category, "produce");
  assert.equal(spinach.location, "fridge");
  assert.equal(spinach.unit, "bag");
  assert.equal(spinach.bestBeforeDays, 5);

  const chicken = findFood("chicken");
  assert.equal(chicken.category, "meat-seafood");
});

test("food suggestions include catalog names and aliases; unknown names do not match", () => {
  assert.ok(FOOD_NAME_SUGGESTIONS.includes("Chicken breast"));
  assert.ok(FOOD_NAME_SUGGESTIONS.includes("spinach"));
  assert.equal(findFood("my homemade soup"), null);
});

test("catalog defaults use supported pantry values and positive date estimates", () => {
  const categories = new Set(["produce", "dairy", "meat-seafood", "pantry", "bakery", "frozen", "other"]);
  const locations = new Set(["pantry", "fridge", "freezer", "other"]);
  const units = new Set(["item", "bag", "bunch", "bottle", "box", "can", "carton", "jar", "pack", "g", "kg", "ml", "l"]);

  for (const food of FOOD_CATALOG) {
    assert.ok(categories.has(food.category), food.name);
    assert.ok(locations.has(food.location), food.name);
    assert.ok(units.has(food.unit), food.name);
    assert.ok(food.quantity > 0, food.name);
    assert.ok(food.bestBeforeDays > 0, food.name);
  }
});
