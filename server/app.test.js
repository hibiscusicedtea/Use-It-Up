import test from "node:test";
import assert from "node:assert/strict";
import app from "../api/items/[id].js";
import { initializeMemoryPantry } from "./database.js";

test("pantry API supports the browser's create, update, status, delete, and reset flow", async (t) => {
  process.env.PANTRY_STORAGE = "memory";
  initializeMemoryPantry([]);
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const itemBody = {
    name: "Baby spinach",
    category: "produce",
    quantity: 1,
    unit: "bag",
    location: "fridge",
    bestBefore: "2026-12-11",
    notes: null
  };

  const initial = await fetch(`${baseUrl}/api/items`);
  assert.deepEqual(await initial.json(), []);

  const create = await fetch(`${baseUrl}/api/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(itemBody)
  });
  assert.equal(create.status, 201);
  const createdItem = await create.json();
  assert.equal(createdItem.name, "Baby spinach");
  assert.equal(createdItem.status, "active");

  const update = await fetch(`${baseUrl}/api/items/${createdItem.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...itemBody, quantity: 2 })
  });
  assert.equal((await update.json()).quantity, 2);

  const markUsed = await fetch(`${baseUrl}/api/items/${createdItem.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "used" })
  });
  assert.equal((await markUsed.json()).status, "used");

  for (const status of ["active", "discarded", "active"]) {
    const response = await fetch(`${baseUrl}/api/items/${createdItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).status, status);
    const [saved] = await (await fetch(`${baseUrl}/api/items`)).json();
    assert.equal(saved.status, status);
    assert.equal(saved.quantity, 2);
  }

  const remove = await fetch(`${baseUrl}/api/items/${createdItem.id}`, { method: "DELETE" });
  assert.equal(remove.status, 204);
  assert.deepEqual(await (await fetch(`${baseUrl}/api/items`)).json(), []);

  const reset = await fetch(`${baseUrl}/api/items/reset-demo`, { method: "POST" });
  assert.equal((await reset.json()).length, 9);
});
