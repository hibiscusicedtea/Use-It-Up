import "dotenv/config";
import express from "express";
import { fileURLToPath } from "node:url";
import { app } from "./app.js";
import { initializeMemoryPantry } from "./database.js";
import { createSampleItems } from "./sample-items.js";

const publicDirectory = fileURLToPath(new URL("../public/", import.meta.url));
const port = Number(process.env.PORT) || 3000;

if (!process.env.MONGODB_URI) {
  process.env.PANTRY_STORAGE = "memory";
  initializeMemoryPantry(createSampleItems());
  console.warn("MONGODB_URI is not set; using sample data in temporary local memory.");
}

app.use(express.static(publicDirectory));
app.listen(port, () => {
  console.log(`Use It Up is available at http://localhost:${port}`);
});
