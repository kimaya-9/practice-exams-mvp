// Tests for choosing the app's language. Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { chooseLanguage, pickLanguage, withoutLanguage } from "../lib/language.js";

test("a stored choice wins over the browser's language", () => {
  assert.equal(pickLanguage("en", "de-DE,de;q=0.9"), "en");
  assert.equal(pickLanguage("de", "en-US,en;q=0.9"), "de");
});

test("an invalid stored choice is ignored", () => {
  for (const cookie of ["fr", "", "DE", "../x", "constructor", undefined]) {
    assert.equal(pickLanguage(cookie, "de-DE,de;q=0.9"), "de", String(cookie));
    assert.equal(pickLanguage(cookie, "en-US"), "en", String(cookie));
  }
});

test("first visit: German only if the browser prefers German", () => {
  const cases = [
    ["de", "de"],
    ["de-AT,de;q=0.9,en;q=0.8", "de"],
    ["DE-de", "de"],
    ["en;q=0.5, de;q=0.9", "de"],
    ["en-US,en;q=0.9,de;q=0.8", "en"],
    ["fr-FR,fr;q=0.9,de;q=0.8", "en"],
    ["de;q=0, en", "en"],
    ["*", "en"],
    ["", "en"],
    [null, "en"],
    [undefined, "en"],
  ];
  for (const [header, expected] of cases) {
    assert.equal(pickLanguage(undefined, header), expected, String(header));
  }
});

test("removes only a leading language from an address", () => {
  assert.equal(withoutLanguage("/de/login"), "/login");
  assert.equal(withoutLanguage("/en"), "/");
  assert.equal(withoutLanguage("/login"), "/login");
  assert.equal(withoutLanguage("/"), "/");
  assert.equal(withoutLanguage("/design"), "/design");
  assert.equal(withoutLanguage("/exams/de"), "/exams/de");
});

// Runs one click on the switch and lists what happened, in order.
async function click(language, current) {
  const steps = [];
  await chooseLanguage(language, current, {
    save: async (value) => steps.push(`save ${value}`),
    reload: () => steps.push("reload"),
  });
  return steps;
}

test("choosing the other language saves it, then reloads the page", async () => {
  assert.deepEqual(await click("de", "en"), ["save de", "reload"]);
});

// Otherwise a later change of the browser's language would override the choice.
test("choosing the language already shown is remembered too, without a reload", async () => {
  assert.deepEqual(await click("en", "en"), ["save en"]);
});
