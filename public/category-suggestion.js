const CATEGORY_KEYWORDS = {
  frozen: ["frozen", "ice cream", "popsicle", "popsicles"],
  "meat-seafood": [
    "bacon", "beef", "chicken", "cod", "crab", "duck", "fish", "ham", "lamb",
    "pork", "salmon", "sausage", "sausages", "seafood", "shrimp", "steak",
    "turkey", "tuna"
  ],
  dairy: [
    "butter", "buttermilk", "cheese", "cream", "egg", "eggs", "milk", "yogurt",
    "yoghurt"
  ],
  bakery: [
    "bagel", "bagels", "bread", "bun", "buns", "cake", "cakes", "cookie",
    "cookies", "croissant", "croissants", "muffin", "muffins", "pastry",
    "pastries", "pie", "pies", "roll", "rolls", "tortilla", "tortillas", "wrap",
    "wraps"
  ],
  pantry: [
    "beans", "canned tomato", "canned tomatoes", "cereal", "flour", "lentils",
    "oats", "oil", "pasta", "peanut butter", "rice", "sauce", "soup", "spice",
    "spices", "sugar", "tomato sauce", "vinegar"
  ],
  produce: [
    "apple", "apples", "asparagus", "avocado", "avocados", "banana", "bananas",
    "berries", "blueberry", "blueberries", "broccoli", "cabbage", "carrot",
    "carrots", "cauliflower", "celery", "corn", "cucumber", "cucumbers",
    "garlic", "grape", "grapes", "kale", "lettuce", "lemon", "lemons", "lime",
    "limes", "mango", "mangoes", "melon", "mushroom", "mushrooms", "onion",
    "onions", "orange", "oranges", "peach", "peaches", "pear", "pears",
    "pepper", "peppers", "pineapple", "potato", "potatoes", "pumpkin", "radish",
    "spinach", "strawberry", "strawberries", "tomato", "tomatoes", "vegetable",
    "vegetables", "zucchini"
  ]
};

export function suggestCategory(name) {
  const normalizedName = " " + String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  if (normalizedName.trim() === "") return "";

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((keyword) => normalizedName.includes(" " + keyword + " "))) {
      return category;
    }
  }
  return "";
}

export function suggestLocation(category) {
  const locations = {
    produce: "fridge",
    dairy: "fridge",
    "meat-seafood": "fridge",
    pantry: "pantry",
    bakery: "pantry",
    frozen: "freezer",
    other: "pantry"
  };
  return locations[category] || "pantry";
}
