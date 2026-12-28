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

// Regression: a column beside the form left an empty space below it, and boxes
// below the form made the page too high for a laptop.
test("the form is narrow, with the progress bar above and nothing below or beside it", { skip }, () => {
  for (const [language, title, bar] of [["en", "What happens next", "Steps to your printed exam"], ["de", "So geht es weiter", "Schritte bis zum gedruckten Test"]]) {
    const html = readFileSync(page(language), "utf8");
    assert.ok(html.split("<form")[0].includes(`aria-label="${bar}"`), `${language}: no bar above the form`);
    assert.match(html, /<section class="[^"]*max-w-3xl/, language);
    assert.ok(!html.includes(`${title}</h2>`), `${language}: boxes are back`);
    assert.doesNotMatch(html, /<div class="[^"]*lg:grid-cols-\[[^"]*"/, `${language}: a column beside the form`);
  }
});

// Regression: on tall screens, the free height became large gaps between the rows.
test("the gaps stay small, and the topics have at most 4 lines when empty", { skip }, () => {
  const html = readFileSync(page("en"), "utf8");
  assert.doesNotMatch(/<form[^>]* class="([^"]*)"/.exec(html)[1], /justify-between/);
  assert.match(/<textarea[^>]*class="([^"]*)"/.exec(html)[1], /min-h-\[clamp\([^\]]*,6rem\)\]/);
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
