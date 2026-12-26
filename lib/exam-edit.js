// The rules for changed questions. For the page and the server, so they always agree.
// Spec: openspec/specs/exam-review/spec.md
import { isLongerThan } from "./exam.js";

export const MAX_TEXT_LENGTH = 500;
const FIELDS = ["question", "answer"];

// stored: the questions in the database. input: [{ number, question, answer }].
// A text that is left out stays as it is. Returns { changes, errors }: only the
// texts that differ, e.g. [{ number: 3, answer: "…" }], or null and an error word
// per number and field, e.g. { 3: { answer: "missing" } }. Input that the page
// never sends, such as an unknown number, gives null for both.
export function checkEdits(stored, input) {
  const refused = { changes: null, errors: null };
  if (!Array.isArray(input)) return refused;

  const waiting = new Map(stored.map((item) => [item.number, item]));
  const changes = [];
  const errors = {};
  for (const item of input) {
    const old = waiting.get(item?.number);
    if (!old || FIELDS.some((field) => !["string", "undefined"].includes(typeof item[field]))) return refused;
    waiting.delete(old.number); // The same number twice is refused.

    const changed = FIELDS.filter((field) => item[field] !== undefined && !isSame(item[field], old[field]));
    if (changed.length === 0) continue;

    const change = { number: old.number };
    changes.push(change);
    for (const field of changed) {
      change[field] = tidy(item[field]);
      const error = !change[field] ? "missing" : isLongerThan(change[field], MAX_TEXT_LENGTH) ? "tooLong" : null;
      if (error) errors[old.number] = { ...errors[old.number], [field]: error };
    }
  }
  return { changes: Object.keys(errors).length === 0 ? changes : null, errors };
}

// The first text of a stored question. The database keeps it at the first change
// (supabase/schema.sql); until then, the text itself is the original.
export function originalOf(stored) {
  return {
    question: stored.original_question ?? stored.question,
    answer: stored.original_answer ?? stored.answer,
  };
}

// a, b: { question, answer }
export function isSameText(a, b) {
  return FIELDS.every((field) => isSame(a[field], b[field]));
}

export function isSame(a, b) {
  return tidy(a) === tidy(b);
}

// The tick box at a changed field switches between the parent's change and the
// original. aside: the change that is not used at the moment.
export function switchField({ text, aside }, original) {
  return isSame(text, original) ? { text: aside ?? text, aside: null } : { text: original, aside: text };
}

// Keeps line breaks, but no other characters that cannot be seen or stored.
function tidy(text) {
  return text.toWellFormed().replace(/\r\n?/g, "\n").replace(/\t/g, " ").replace(/[^\P{Cc}\n]/gu, "").trim();
}
