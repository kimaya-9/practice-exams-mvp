// Tests for editing questions and approving exams. Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkEdits, isSameText, originalOf, switchField } from "../lib/exam-edit.js";
import { approveExam, deleteExam, saveEdits } from "../lib/change-exam.js";
import en from "../lib/texts/en.js";
import de from "../lib/texts/de.js";

const STORED = [1, 2, 3].map((number) => ({ number, question: `Q${number}`, answer: `A${number}` }));
const edit = (number, changes) => ({ ...STORED[number - 1], ...changes });
const ID = "3f2b8c1e-6a4d-4e0f-9b7a-0123456789ab";

test("only changed questions are saved, tidied but with their lines", () => {
  const input = [edit(1), edit(2, { answer: " new\u0000\r\nsecond line " }), edit(3, { question: "Q3 " })];
  assert.deepEqual(checkEdits(STORED, input), { changes: [{ number: 2, answer: "new\nsecond line" }], errors: {} });
  assert.deepEqual(checkEdits(STORED, []), { changes: [], errors: {} });
});

test("empty and too long texts are named per field", () => {
  const input = [edit(1, { answer: " \n " }), edit(2, { question: "ä".repeat(501), answer: "" }), edit(3, { answer: "😀".repeat(500) })];
  const { changes, errors } = checkEdits(STORED, input);
  assert.equal(changes, null);
  assert.deepEqual(errors, { 1: { answer: "missing" }, 2: { question: "tooLong", answer: "missing" } });
});

test("invented entries are refused", () => {
  for (const input of [null, "x", {}, [null], [edit(1, { number: 4 })], [edit(1, { number: "1" })], [edit(1), edit(1)], [edit(1, { question: 5 })], [{ number: 1, question: "Q", answer: null }]]) {
    assert.deepEqual(checkEdits(STORED, input), { changes: null, errors: null }, JSON.stringify(input));
  }
});

test("every problem has a message in both languages", () => {
  for (const { exam } of [en, de]) {
    for (const word of ["missing", "tooLong"]) assert.ok(exam.editing.fieldErrors[word], word);
    for (const word of ["signedOut", "notFound", "invalid", "tryAgain"]) assert.ok(exam.editing.errors[word], word);
  }
});

function fakeSupabase({ user = { id: "parent-1" }, exam = { num_questions: 3, questions: STORED }, readError = null, saveError = null, found = true } = {}) {
  const saved = [];
  return {
    saved,
    auth: { getUser: async () => ({ data: { user } }) },
    from: (table) => ({
      select: () => ({ eq: (column, value) => ({ maybeSingle: async () => {
        assert.deepEqual([table, column, value], ["exams", "id", ID]);
        return { data: readError ? null : exam, error: readError };
      } }) }),
      update: (values) => ({ eq: (column, value) => ({ select: async () => {
        saved.push([table, values, column, value]);
        return saveError ? { data: null, error: saveError } : { data: found ? [{ id: value }] : [], error: null };
      } }) }),
      delete: () => ({ eq: async (column, value) => {
        saved.push([table, "deleted", column, value]);
        return { error: saveError };
      } }),
      upsert: async (rows, options) => {
        saved.push([table, rows, options]);
        return { error: saveError };
      },
    }),
  };
}

test("changes are saved together in one step", async () => {
  const supabase = fakeSupabase();
  const input = [edit(1, { answer: "x" }), edit(3, { question: "y" })];
  assert.deepEqual(await saveEdits(supabase, ID, input.map((item) => ({ ...item, exam_id: "other", id: "other" }))), { ok: true });
  assert.deepEqual(supabase.saved, [["questions", [
    { exam_id: ID, number: 1, question: "Q1", answer: "x" },
    { exam_id: ID, number: 3, question: "y", answer: "A3" },
  ], { onConflict: "exam_id,number" }]]);
});

// Regression: the page sent both texts, so an answer corrected in another tab
// after this page was opened became the old one again.
test("a changed question does not undo its answer from another tab", async () => {
  const opened = [{ number: 1, question: "Q1", answer: "old" }];
  const { changes } = checkEdits(opened, [{ number: 1, question: "new", answer: "old" }]);
  const supabase = fakeSupabase();
  assert.deepEqual(await saveEdits(supabase, ID, changes), { ok: true });
  assert.deepEqual(supabase.saved[0][1], [{ exam_id: ID, number: 1, question: "new", answer: "A1" }]);
});

test("without a change nothing is written, so an approval stays", async () => {
  const supabase = fakeSupabase();
  assert.deepEqual(await saveEdits(supabase, ID, [edit(1)]), { ok: true });
  assert.deepEqual(supabase.saved, []);
});

test("refused changes write nothing", async () => {
  const changed = [edit(1, { answer: "x" })];
  const cases = [
    [{ user: null }, ID, changed, { error: "signedOut" }],
    // Row Level Security hides someone else's exam, so it looks like a missing one.
    [{ exam: null }, ID, changed, { error: "notFound" }],
    [{}, "abc", changed, { error: "notFound" }],
    [{ readError: { code: "XX000" } }, ID, changed, { error: "tryAgain" }],
    [{}, ID, [edit(1, { answer: "" })], { error: "invalid", fields: { 1: { answer: "missing" } } }],
    [{}, ID, [edit(1, { number: 9 })], { error: "tryAgain" }],
  ];
  for (const [database, id, input, expected] of cases) {
    const supabase = fakeSupabase(database);
    assert.deepEqual(await saveEdits(supabase, id, input, () => {}), expected);
    assert.deepEqual(supabase.saved, []);
  }
});

test("a database error is reported without the parent's text", async () => {
  const logs = [];
  const supabase = fakeSupabase({ saveError: { code: "XX000", message: "secret" } });
  assert.deepEqual(await saveEdits(supabase, ID, [edit(1, { answer: "secret" })], (text) => logs.push(text)), { error: "tryAgain" });
  assert.equal(logs.length, 1);
  assert.doesNotMatch(logs[0], /secret/);
});

test("the original is the first text, or the text itself while nothing was changed", () => {
  assert.deepEqual(originalOf({ ...STORED[0], original_question: null, original_answer: null }), { question: "Q1", answer: "A1" });
  const changed = { ...STORED[0], original_question: "first Q", original_answer: "first A" };
  assert.deepEqual(originalOf(changed), { question: "first Q", answer: "first A" });
  assert.equal(isSameText(changed, originalOf(changed)), false);
  // Restored: the database still has the original, but nothing differs.
  assert.equal(isSameText({ question: "first Q ", answer: "first A" }, originalOf(changed)), true);
});

test("restoring the original is saved like any other change", () => {
  const stored = [{ ...STORED[0], original_question: "Q1", original_answer: "first" }];
  const { changes } = checkEdits(stored, [{ number: 1, ...originalOf(stored[0]) }]);
  assert.deepEqual(changes, [{ number: 1, answer: "first" }]);
});

test("the tick box switches one field between the change and the original", () => {
  const off = switchField({ text: "mine", aside: null }, "first");
  assert.deepEqual(off, { text: "first", aside: "mine" });
  assert.deepEqual(switchField(off, "first"), { text: "mine", aside: null });
  // An emptied field is a change too.
  assert.deepEqual(switchField({ text: "", aside: null }, "first"), { text: "first", aside: "" });
  assert.deepEqual(switchField({ text: "first", aside: "" }, "first"), { text: "", aside: null });
});

// The rule itself runs in the database; this keeps it from being lost.
test("the database file keeps the first text at a change", () => {
  const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
  for (const column of ["question", "answer"]) {
    assert.match(schema, new RegExp(`add column if not exists original_${column} text`));
    assert.match(schema, new RegExp(`new.original_${column} := coalesce\\(old.original_${column}, old.${column}\\)`));
  }
  assert.match(schema, /create trigger questions_keep_original\s+before update on public.questions/);
});

test("a complete draft is approved, and nothing else is changed", async () => {
  const supabase = fakeSupabase();
  assert.deepEqual(await approveExam(supabase, ID, STORED), { ok: true });
  assert.deepEqual(supabase.saved, [["exams", { status: "approved" }, "id", ID]]);
});

test("an exam that must not be approved stays as it is", async () => {
  const cases = [
    [{ user: null }, ID, "signedOut"],
    [{ exam: null }, ID, "notFound"],
    [{}, "abc", "notFound"],
    [{ readError: { code: "XX000" } }, ID, "tryAgain"],
    [{ exam: { num_questions: 5, questions: STORED } }, ID, "incomplete"],
    [{ exam: { num_questions: 5, questions: [] } }, ID, "incomplete"],
  ];
  for (const [database, id, error] of cases) {
    const supabase = fakeSupabase(database);
    assert.deepEqual(await approveExam(supabase, id, STORED, () => {}), { error });
    assert.deepEqual(supabase.saved, []);
    for (const { exam } of [en, de]) assert.ok(exam.approving.errors[error], error);
  }
});

// Regression: a page that was still open approved a text that had been changed in
// another tab, although the parent had not seen it here.
test("a text that this page did not show is not approved", async () => {
  const cases = [
    [edit(1), edit(2, { answer: "old" }), edit(3)],
    [edit(1), edit(2)],
    [edit(1), edit(1), edit(3)],
    [],
    null,
    "x",
    undefined,
  ];
  for (const seen of cases) {
    const supabase = fakeSupabase();
    assert.deepEqual(await approveExam(supabase, ID, seen), { error: "changed" }, JSON.stringify(seen));
    assert.deepEqual(supabase.saved, []);
  }
  for (const { exam } of [en, de]) assert.ok(exam.approving.errors.changed);
});

test("approving says so if it did not work", async () => {
  assert.deepEqual(await approveExam(fakeSupabase({ saveError: { code: "XX000" } }), ID, STORED, () => {}), { error: "tryAgain" });
  assert.deepEqual(await approveExam(fakeSupabase({ found: false }), ID, STORED), { error: "notFound" });
});

test("deleting removes exactly one version", async () => {
  const supabase = fakeSupabase();
  assert.deepEqual(await deleteExam(supabase, ID), { ok: true });
  assert.deepEqual(supabase.saved, [["exams", "deleted", "id", ID]]);
});

test("deleting says so if it did not work", async () => {
  for (const [database, id, error, tried] of [[{ user: null }, ID, "signedOut", 0], [{}, "abc", "tryAgain", 0], [{}, null, "tryAgain", 0], [{ saveError: { code: "XX000" } }, ID, "tryAgain", 1]]) {
    const supabase = fakeSupabase(database);
    assert.deepEqual(await deleteExam(supabase, id, () => {}), { error });
    assert.equal(supabase.saved.length, tried);
    for (const { exam } of [en, de]) assert.ok(exam.deleting.errors[error], error);
  }
});
