// Tests for printing an exam. Run with: node --test
// They render the real sheets, so JSX is translated by the compiler of Next.js.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadPrintExam, pdfNames, printOnly } from "../lib/print-exam.js";
import { printAddress } from "../lib/exam-view.js";
import en from "../lib/texts/en.js";
import de from "../lib/texts/de.js";

const root = new URL("../", import.meta.url);
const swc = createRequire(import.meta.url)("next/dist/build/swc");
await swc.loadBindings();
registerHooks({
  resolve(name, context, next) {
    if (/^next\/[\w-]+$/.test(name)) return next(`${name}.js`, context);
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
const { PrintSheets } = await import("../components/print-sheets.js");

const ID = "3f2b8c1e-6a4d-4e0f-9b7a-0123456789ab";
const LAST_TO_FIRST = (count) => Array.from({ length: count }, (_, index) => count - index);
const exam = (count, changes) => ({
  id: ID,
  school_class: "Class 5",
  subject: "Mathematics",
  topics: ["fractions", "decimals"],
  language: "English",
  version: 2,
  questions: LAST_TO_FIRST(count).map((number) => ({ number, question: `Task-${number}.`, answer: `Solution-${number}.` })),
  ...changes,
});

// The HTML of the question paper and of the answer sheet.
function render(value, texts = en.exam) {
  const html = renderToStaticMarkup(createElement(PrintSheets, { exam: value, texts }));
  const sheets = html.match(/<article.*?<\/article>/gs);
  assert.equal(sheets.length, 2);
  return sheets;
}

test("both sheets have every question number once and in order", () => {
  for (const count of [5, 20]) {
    const numbers = Array.from({ length: count }, (_, index) => String(index + 1));
    const [paper, answers] = render(exam(count));
    assert.deepEqual([...paper.matchAll(/Task-(\d+)\./g)].map(([, number]) => number), numbers);
    assert.deepEqual([...answers.matchAll(/Solution-(\d+)\./g)].map(([, number]) => number), numbers);
    // The number shown beside an answer is the number of its question.
    const shown = [...answers.matchAll(/<li[ >].*?<\/li>/gs)].map(([row]) => row.replace(/<[^>]+>/g, " ").trim().split(/\s+/));
    assert.deepEqual(shown, numbers.map((number) => [number, `Solution-${number}.`]));
  }
});

test("the question paper has room to write, but no answer", () => {
  const [paper] = render(exam(5));
  assert.doesNotMatch(paper, /Solution/);
  assert.match(paper, /Name:/);
  assert.match(paper, /Date:/);
  assert.equal(paper.match(/data-line/g).length, 5 * 2);
});

test("both sheets say to which exam and version they belong", () => {
  for (const sheet of render(exam(5))) {
    for (const text of ["Class 5 · Mathematics", "fractions, decimals", "Version 2"]) assert.ok(sheet.includes(text), text);
  }
});

test("code in an exam is shown as text", () => {
  const code = "<script>alert(1)</script>";
  const sheets = render(exam(5, { subject: code, topics: [code], questions: [{ number: 1, question: code, answer: code }] }));
  for (const sheet of sheets) {
    assert.doesNotMatch(sheet, /<script/);
    assert.match(sheet, /&lt;script&gt;/);
  }
});

test("the sheets are in the language of the exam and not translated", () => {
  const [paper, answers] = render(exam(5, { language: "German", subject: "Mathematik" }), de.exam);
  assert.match(paper, /Datum:/);
  assert.match(paper, /Klasse 5 · Mathematik/);
  assert.match(answers, /Lösungsblatt/);
  for (const sheet of [paper, answers]) assert.match(sheet, /^<article[^>]*lang="de"[^>]*translate="no"/);
  const page = readFileSync(new URL("app/[lang]/(app)/exams/[id]/print/page.js", root), "utf8");
  assert.match(page, /<PrintSheets exam=\{exam\} texts=\{textsIn\(exam\.language\)\.exam\}/);
});

// rows: the exams this parent may see (Row Level Security hides all others).
function fakeSupabase(rows, error = null) {
  const asked = [];
  return {
    asked,
    from: () => ({
      select: (columns) => {
        const filters = {};
        const query = {
          eq: (column, value) => ((filters[column] = value), query),
          maybeSingle: async () => {
            const row = rows.find((item) => Object.entries(filters).every(([column, value]) => item[column] === value)) ?? null;
            asked.push({ columns, filters });
            return { data: error ? null : row, error };
          },
        };
        return query;
      },
    }),
  };
}

test("an approved exam is loaded with its questions", async () => {
  const approved = exam(5, { status: "approved" });
  assert.deepEqual(await loadPrintExam(fakeSupabase([approved]), ID), { exam: approved });
});

test("the questions of a draft never reach the page", async () => {
  const supabase = fakeSupabase([exam(5, { status: "draft" })]);
  assert.deepEqual(await loadPrintExam(supabase, ID), { problem: "draft" });
  for (const { columns, filters } of supabase.asked) {
    if (/questions/.test(columns)) assert.equal(filters.status, "approved");
  }
});

test("someone else's and unknown exams are not found", async () => {
  assert.deepEqual(await loadPrintExam(fakeSupabase([]), ID), { problem: "notFound" });
  const supabase = fakeSupabase([]);
  assert.deepEqual(await loadPrintExam(supabase, "abc"), { problem: "notFound" });
  assert.deepEqual(supabase.asked, []);
});

test("a database error is reported without the parent's text", async () => {
  const logs = [];
  const supabase = fakeSupabase([], { code: "XX000", message: "secret" });
  assert.deepEqual(await loadPrintExam(supabase, ID, (text) => logs.push(text)), { problem: "loadError" });
  assert.equal(logs.length, 1);
  assert.doesNotMatch(logs[0], /secret/);
});

test("each button prints only its sheet, afterwards both are there again", () => {
  for (const sheet of ["questions", "answers"]) {
    const element = { dataset: {} };
    const document = { title: "Print exam · PrepPilot", documentElement: element };
    const page = Object.assign(new EventTarget(), { document, print: () => (page.printed = element.dataset.print) });
    printOnly(sheet, "PDF name", page);
    assert.equal(document.title, "PDF name");
    assert.equal(page.printed, sheet);
    // Some browsers go on at once while the print window is still open.
    assert.equal(element.dataset.print, sheet);
    page.dispatchEvent(new Event("afterprint"));
    assert.equal("print" in element.dataset, false);
    assert.equal(document.title, "Print exam · PrepPilot");
  }
  const [paper, answers] = render(exam(5));
  assert.match(paper, /in-data-\[print=answers\]:print:hidden/);
  assert.match(answers, /in-data-\[print=questions\]:print:hidden/);
  assert.match(answers, /print:break-before-page/);
});

// Regression: the name of the PDF stayed as the title of the page.
test("after a blocked print window, the next print still cleans up everything", () => {
  const element = { dataset: {} };
  const document = { title: "Print exam", documentElement: element };
  const page = Object.assign(new EventTarget(), { document, print: () => {} });
  printOnly("questions", "Questions PDF", page);
  // No "afterprint" here.
  printOnly("answers", "Answers PDF", page);
  assert.deepEqual([element.dataset.print, document.title], ["answers", "Answers PDF"]);
  page.dispatchEvent(new Event("afterprint"));
  assert.deepEqual([element.dataset.print, document.title], [undefined, "Print exam"]);
});

test("a saved PDF gets a clear name of its own", () => {
  assert.deepEqual(pdfNames(exam(5), en.exam), {
    questions: "PrepPilot - Class 5 - Mathematics - fractions, decimals - Version 2 - Practice exam",
    answers: "PrepPilot - Class 5 - Mathematics - fractions, decimals - Version 2 - Answer sheet",
  });
  const german = pdfNames(exam(5, { language: "German", subject: "Mathematik", topics: ["Brüche"], version: 1 }), de.exam);
  assert.equal(german.answers, "PrepPilot - Klasse 5 - Mathematik - Brüche - Version 1 - Lösungsblatt");
});

test("parents can type anything, but the name of the PDF stays short and allowed", () => {
  const topics = ['1/2: "half" <or> less?', "a\\b|c*\n", "very long topic ".repeat(20), "x".repeat(300)];
  for (const topic of topics) {
    const { questions } = pdfNames(exam(5, { topics: [topic], subject: topic }), en.exam);
    assert.doesNotMatch(questions, /[\\/:*?"<>|\n]/);
    assert.ok(questions.length <= 170, String(questions.length));
    assert.match(questions, /^PrepPilot - Class 5 - .+ - Version 2 - Practice exam$/);
  }
  assert.equal(pdfNames(exam(5, { topics: ["???"] }), en.exam).questions, "PrepPilot - Class 5 - Mathematics - Version 2 - Practice exam");
});

test("only an approved exam offers printing, and nothing says that it comes later", () => {
  assert.equal(printAddress(ID), `/exams/${ID}/print`);
  const details = readFileSync(new URL("components/exam-details.js", root), "utf8");
  assert.match(details, /\{!isDraft && \(\s*<Link href=\{printAddress\(exam\.id\)\}/);
  const list = readFileSync(new URL("app/[lang]/(app)/page.js", root), "utf8");
  assert.match(list, /<Link href=\{printAddress\(approved\.id\)\}/);
  assert.doesNotMatch(en.exam.approving.doneText, /soon/);
  assert.doesNotMatch(de.exam.approving.doneText, /bald/);
});

// Regression: the browser printed its own date and the title of the page on top.
test("the browser's date, title and address are not on the paper", () => {
  const styles = readFileSync(new URL("app/globals.css", root), "utf8");
  const page = /@page \{(.*?)\n\}/s.exec(styles)?.[1] ?? "";
  for (const place of ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"]) {
    assert.match(page, new RegExp(`@${place} \\{ content: ""; \\}`), place);
  }
});

test("both sheets start with the logo and the name in the middle, not as a link", () => {
  for (const sheet of render(exam(5))) {
    assert.match(sheet.slice(0, sheet.indexOf("<h2")), /<svg.*Prep<\/span>.*Pilot<\/span>/s);
    assert.match(sheet, /<header[^>]*><div data-brand="true" class="[^"]*justify-center/);
    assert.doesNotMatch(sheet, /<a /);
  }
});

test("the faint name is a background that the print window can switch off", () => {
  const html = renderToStaticMarkup(createElement(PrintSheets, { exam: exam(5), texts: en.exam }));
  const marks = html.match(/<div[^>]*data-watermark[^>]*>/g);
  assert.equal(marks.length, 1); // "fixed" repeats it on every page
  assert.match(marks[0], /aria-hidden="true"/);
  for (const part of ["fixed", "opacity-0", "print:opacity-100", "[print-color-adjust:economy]", "bg-[url(/watermark.svg)]"]) assert.ok(marks[0].includes(part), part);
  assert.ok(existsSync(new URL("public/watermark.svg", root)));
  // A white sheet would cover it.
  for (const sheet of render(exam(5))) assert.match(sheet, /^<article[^>]*print:bg-transparent/);
});

test("header, footer and controls are not printed", () => {
  for (const [file, element] of [["components/site-header.js", "header"], ["components/site-footer.js", "footer"], ["app/[lang]/(app)/exams/[id]/print/page.js", "div"]]) {
    assert.match(readFileSync(new URL(file, root), "utf8"), new RegExp(`<${element} className="[^"]*print:hidden`), file);
  }
});
