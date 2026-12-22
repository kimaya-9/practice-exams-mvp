// Every text must exist in both languages. Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import en from "../lib/texts/en.js";
import de from "../lib/texts/de.js";

// { login: { title: "Sign in" } } -> [["login.title", "Sign in"]]
function flatten(texts, path = "") {
  return Object.entries(texts).flatMap(([key, value]) => {
    const name = path ? `${path}.${key}` : key;
    return value && typeof value === "object" ? flatten(value, name) : [[name, value]];
  });
}

const names = (texts) => flatten(texts).map(([name]) => name);

test("no text is missing in German", () => {
  assert.deepEqual(names(en).filter((name) => !names(de).includes(name)), []);
});

test("no text is missing in English", () => {
  assert.deepEqual(names(de).filter((name) => !names(en).includes(name)), []);
});

test("no text is empty", () => {
  for (const [language, texts] of Object.entries({ en, de })) {
    for (const [name, value] of flatten(texts)) {
      assert.ok(typeof value === "string" && value.trim(), `${language}: ${name}`);
    }
  }
});
