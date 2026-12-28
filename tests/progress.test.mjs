// Tests for the progress bar. Run with: node --test
// They render the real bar, so JSX is translated by the compiler of Next.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PROGRESS_STEPS, currentStep } from "../lib/exam-progress.js";
import en from "../lib/texts/en.js";
import de from "../lib/texts/de.js";

const root = new URL("../", import.meta.url);
const swc = createRequire(import.meta.url)("next/dist/build/swc");
await swc.loadBindings();
registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith("@/")) return next(name, context);
    const file = [`${name.slice(2)}.js`, `${name.slice(2)}.jsx`].map((path) => new URL(path, root)).find((url) => existsSync(url));
    return next(file.href, context);
  },
  load(url, context, next) {
    if (!url.startsWith(new URL("components/", root).href)) return next(url, context);
    const { code } = swc.transformSync(readFileSync(fileURLToPath(url), "utf8"), {
      jsc: { parser: { syntax: "ecmascript", jsx: true }, transform: { react: { runtime: "automatic" } }, target: "es2022" },
      module: { type: "es6" },
    });
    return { format: "module", source: code, shortCircuit: true };
  },
});
const { ExamProgress } = await import("../components/exam-progress.js");

const read = (path) => readFileSync(new URL(path, root), "utf8");
const render = (state, texts = en.exam.progress) => renderToStaticMarkup(createElement(ExamProgress, { state, texts }));
const items = (html) => [...html.matchAll(/<li.*?<\/li>/gs)].map(([item]) => item);
const text = (html) => html.replace(/<[^>]+>/g, " ").replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();

test("each state has its current step", () => {
  assert.deepEqual(PROGRESS_STEPS, ["setUp", "generate", "review", "approve", "print"]);
  // A failed creation shows the form again, so it has no state of its own.
  const expected = { form: "setUp", creating: "generate", draft: "review", approved: "print" };
  for (const [state, step] of Object.entries(expected)) assert.equal(PROGRESS_STEPS[currentStep(state)], step, state);
});

test("the bar is a list with one current step; the steps before it are done", () => {
  for (const [state, current] of [["form", 0], ["creating", 1], ["draft", 2], ["approved", 4]]) {
    for (const { progress } of [en.exam, de.exam]) {
      const html = render(state, progress);
      const steps = items(html);
      assert.match(html, /<ol/);
      assert.equal(steps.length, 5);
      steps.forEach((step, index) => {
        assert.ok(text(step).includes(progress.steps[PROGRESS_STEPS[index]]));
        assert.equal(step.includes('aria-current="step"'), index === current, `${state} ${index}`);
        // Green, orange and grey. Not only the color: finished steps have a tick,
        // the others their number.
        assert.equal(step.includes("bg-emerald-600 text-white"), index < current);
        assert.equal(step.includes("bg-brand-orange text-black"), index === current);
        assert.equal(step.includes("<svg"), index < current);
        assert.equal(text(step).includes(progress.done), index < current);
        assert.equal(text(step).includes(String(index + 1)), index >= current);
      });
    }
  }
});

test("on a phone, the bar names the step and its number", () => {
  const phone = (html) => text(html.match(/<p.*?<\/p>/s)[0]);
  assert.equal(phone(render("draft")), "Step 3 of 5: Review & edit");
  assert.equal(phone(render("draft", de.exam.progress)), "Schritt 3 von 5: Prüfen & bearbeiten");
});

test("New exam shows the bar instead of the boxes that said the same", () => {
  assert.doesNotMatch(read("app/[lang]/(app)/exams/new/page.js"), /NextSteps/);
  for (const { newExam } of [en, de]) assert.equal(newExam.next, undefined);
});

test("the bar is never printed", () => {
  assert.match(render("approved"), /^<nav[^>]*class="[^"]*print:hidden/);
});

test("only the three pages of the way to the paper show the bar", () => {
  const pages = ["app/", "components/"].flatMap((folder) =>
    readdirSync(new URL(folder, root), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".js"))
      .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("\\", "/"))
  );
  const users = pages.filter((path) => /<ExamProgress /.test(readFileSync(path, "utf8"))).map((path) => path.split("/").filter(Boolean).slice(-2).join("/"));
  assert.deepEqual(users.sort(), ["[id]/page.js", "components/new-exam-form.js", "print/page.js"]);
  assert.match(read("components/new-exam-form.js"), /<ExamProgress state=\{pending \? "creating" : "form"\}/);
  assert.match(read("app/[lang]/(app)/exams/[id]/page.js"), /<ExamProgress state=\{data\.status\}/);
  // The print view of a draft asks for approval instead.
  assert.match(read("app/[lang]/(app)/exams/[id]/print/page.js"), /\{exam && <ExamProgress state="approved"/);
});
