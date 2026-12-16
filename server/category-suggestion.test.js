import test from "node:test";
import assert from "node:assert/strict";
import { suggestCategory } from "../public/category-suggestion.js";

test("suggests categories from common food names regardless of case", () => {
  assert.equal(suggestCategory("Baby spinach"), "produce");
  assert.equal(suggestCategory("CHICKEN breast"), "meat-seafood");
});

test("prioritizes an explicit frozen descriptor", () => {
  assert.equal(suggestCategory("Frozen spinach"), "frozen");
});

test("does not match a keyword embedded in another word", () => {
  assert.equal(suggestCategory("hamper"), "");
});

test("returns no suggestion for an unrecognized name", () => {
  assert.equal(suggestCategory(""), "");
  assert.equal(suggestCategory("special grocery"), "");
});
