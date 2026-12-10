import express from "express";
import { getPantryCollection } from "./database.js";
import { createPantryItem, STATUSES, validatePantryItem } from "./pantry-item.js";
import { createSampleItems } from "./sample-items.js";

export const app = express();
const itemIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

app.use(express.json({ limit: "32kb" }));

app.get("/api/status", (req, res) => {
  res.json({ storage: process.env.PANTRY_STORAGE === "memory" ? "memory" : "mongodb" });
});

function toApiItem(document) {
  const { _id, ...item } = document;
  return { id: String(_id), ...item };
}

function sendValidationError(res, errors) {
  res.status(400).json({ error: "Please check the pantry item fields and try again.", fields: errors });
}

function validateId(req, res, next) {
  if (!itemIdPattern.test(req.params.id)) {
    return res.status(400).json({ error: "Pantry item ID is invalid." });
  }
  next();
}

app.get("/api/items", async (req, res, next) => {
  try {
    const collection = await getPantryCollection();
    const documents = await collection.find().sort({ createdAt: -1 }).toArray();
    res.json(documents.map(toApiItem));
  } catch (error) {
    next(error);
  }
});

app.post("/api/items", async (req, res, next) => {
  try {
    const { value, errors } = validatePantryItem(req.body);
    if (errors) return sendValidationError(res, errors);

    const item = createPantryItem(value);
    const collection = await getPantryCollection();
    await collection.insertOne(item);
    res.status(201).json(toApiItem(item));
  } catch (error) {
    next(error);
  }
});

app.post("/api/items/reset-demo", async (req, res, next) => {
  try {
    const collection = await getPantryCollection();
    const items = createSampleItems();
    await collection.deleteMany({});
    await collection.insertMany(items);
    res.json(items.map(toApiItem));
  } catch (error) {
    next(error);
  }
});

app.put("/api/items/:id", validateId, async (req, res, next) => {
  try {
    const { value, errors } = validatePantryItem(req.body);
    if (errors) return sendValidationError(res, errors);

    const collection = await getPantryCollection();
    const updatedAt = new Date().toISOString();
    const result = await collection.findOneAndUpdate(
      { _id: req.params.id },
      { $set: { ...value, updatedAt } },
      { returnDocument: "after" }
    );
    if (!result) return res.status(404).json({ error: "Pantry item was not found." });
    res.json(toApiItem(result));
  } catch (error) {
    next(error);
  }
});

app.patch("/api/items/:id", validateId, async (req, res, next) => {
  try {
    const status = req.body?.status;
    if (!STATUSES.includes(status)) {
      return sendValidationError(res, { status: "Choose a valid item status." });
    }

    const collection = await getPantryCollection();
    const result = await collection.findOneAndUpdate(
      { _id: req.params.id },
      { $set: { status, updatedAt: new Date().toISOString() } },
      { returnDocument: "after" }
    );
    if (!result) return res.status(404).json({ error: "Pantry item was not found." });
    res.json(toApiItem(result));
  } catch (error) {
    next(error);
  }
});

app.delete("/api/items/:id", validateId, async (req, res, next) => {
  try {
    const collection = await getPantryCollection();
    const result = await collection.deleteOne({ _id: req.params.id });
    if (!result.deletedCount) return res.status(404).json({ error: "Pantry item was not found." });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must contain valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large." });
  }
  console.error("Pantry API error:", error.name);
  res.status(500).json({ error: "Unable to connect to the pantry database. Check the server configuration and try again." });
});
