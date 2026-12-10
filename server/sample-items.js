import { createPantryItem } from "./pantry-item.js";

function dateOffset(days) {
  const date = new Date();
  date.setUTCHours(12, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function createSampleItems() {
  const samples = [
    ["Baby spinach", "produce", 1, "bag", "fridge", 1, "Try it in pasta or a quick salad."],
    ["Strawberries", "produce", 1, "box", "fridge", 2, "Rinse just before eating."],
    ["Greek yogurt", "dairy", 1, "carton", "fridge", 3, null],
    ["Sourdough loaf", "bakery", 1, "item", "pantry", 4, "Freeze slices if you will not finish it."],
    ["Carrots", "produce", 4, "item", "fridge", 7, null],
    ["Rolled oats", "pantry", 1, "bag", "pantry", 100, "Breakfast shelf."],
    ["Frozen peas", "frozen", 1, "bag", "freezer", 70, null],
    ["Chickpeas", "pantry", 3, "can", "pantry", 180, null],
    ["Eggs", "dairy", 6, "item", "fridge", 9, null]
  ];

  return samples.map(([name, category, quantity, unit, location, days, notes]) => {
    return createPantryItem({
      name,
      category,
      quantity,
      unit,
      location,
      bestBefore: dateOffset(days),
      notes
    });
  });
}
