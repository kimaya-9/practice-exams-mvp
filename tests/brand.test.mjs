// Regression test: the browser's translation turned the name into "Prep Pilot".
// Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the browser does not translate the name PrepPilot", () => {
  const brand = readFileSync(new URL("../components/brand.js", import.meta.url), "utf8");
  assert.match(brand, /<span translate="no"[^>]*>\s*<span[^>]*>Prep<\/span>\s*<span[^>]*>Pilot<\/span>/);
});
