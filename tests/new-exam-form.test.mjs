// Regression test for the page /exams/new. Run with: node --test
// Needs the build (npm run build); without it, the test is skipped.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const page = (language) => new URL(`../.next/server/app/${language}/exams/new.html`, import.meta.url);
const skip = existsSync(page("en")) ? false : "no build yet";

// Regression: a click before the page had loaded sent the form as an address,
// so the entries were lost and could be read there.
test("the button is off until the page has fully loaded", { skip }, () => {
  for (const language of ["en", "de"]) {
    const html = readFileSync(page(language), "utf8");
    const button = /<button[^>]*type="submit"[^>]*>(Create exam|Test erstellen)/.exec(html)?.[0];
    assert.ok(button, `${language}: no button found`);
    assert.match(button, /\sdisabled=""/, language);
  }
});

// Regression: the subjects were only browser suggestions, and some browsers
// showed an empty list.
test("the subjects are options of a normal dropdown", { skip }, () => {
  for (const [language, subject] of [["en", "Mathematics"], ["de", "Mathematik"]]) {
    const html = readFileSync(page(language), "utf8");
    const select = /<select[^>]*name="subject"[^>]*>.*?<\/select>/s.exec(html)?.[0];
    assert.ok(select, `${language}: no dropdown found`);
    assert.ok(select.includes(`<option value="${subject}">`), language);
  }
});

// Regression: the steps stood beside the form and left an empty space below them.
test("the three steps are in one row below the form", { skip }, () => {
  for (const [language, title] of [["en", "What happens next"], ["de", "So geht es weiter"]]) {
    const html = readFileSync(page(language), "utf8");
    const [form, below] = html.split("</form>");
    assert.ok(!form.includes(`${title}</h2>`), `${language}: steps before the form`);
    assert.ok(below?.includes(`${title}</h2>`), `${language}: no steps below the form`);
    const list = /<ol class="([^"]*)"/.exec(below)?.[1] ?? "";
    assert.match(list, /sm:grid-cols-3/, language);
    assert.doesNotMatch(list, /lg:grid-cols-1/, `${language}: stacked on wide screens`);
    assert.doesNotMatch(html, /<div class="[^"]*lg:grid-cols-\[[^"]*"/, `${language}: a column beside the form`);
  }
});

const source = readFileSync(new URL("../components/new-exam-form.js", import.meta.url), "utf8");

// Regression: after creating an exam, the browser's Back button showed the
// remembered list without the new exam.
test("creating an exam makes the app load its pages again", () => {
  const success = /if \(answer\.id\) \{(.*?)\} else/s.exec(source)?.[1] ?? "";
  assert.match(success, /router\.push\(/);
  assert.match(success, /router\.refresh\(\)/);
});

// Regression: a parent who opened the language list and kept German got an
// English exam after choosing the subject English.
test("opening the language list counts as choosing the language shown", () => {
  const button = /<button\s+type="button"\s+onClick=\{(\w+)\}[^>]*>\s*\{texts\.changeLanguage\}/.exec(source);
  assert.ok(button, "no button found");
  const handler = new RegExp(`function ${button[1]}\\(\\) \\{(.*?)\\n  \\}`, "s").exec(source)?.[1] ?? "";
  assert.match(handler, /setOwnLanguage\(language\)/);
});
