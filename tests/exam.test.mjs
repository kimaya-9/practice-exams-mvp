// Tests for the rules of an exam request. Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkExamRequest, isQuestionCountAllowed } from "../lib/exam.js";

test("5 to 20 questions are allowed", () => {
  for (const count of [5, 10, 20]) assert.equal(isQuestionCountAllowed(count), true, `${count} questions`);
});

test("fewer than 5 or more than 20 questions are refused", () => {
  for (const count of [-5, 0, 4, 21]) assert.equal(isQuestionCountAllowed(count), false, `${count} questions`);
});

test("only a whole number counts as a number of questions", () => {
  for (const count of [7.5, NaN, "10", "", null, undefined, [10]]) {
    assert.equal(isQuestionCountAllowed(count), false, String(count));
  }
});

const VALID = {
  schoolClass: "Class 5",
  subject: "Mathematics",
  topics: "fractions, decimals",
  difficulty: "medium",
  numQuestions: 10,
  language: "German",
};
const errorsFor = (changes) => checkExamRequest({ ...VALID, ...changes }).errors;

test("a valid request becomes an exam with exactly the known fields", () => {
  const { exam, errors } = checkExamRequest({ ...VALID, ownerId: "someone-else", status: "approved" });
  assert.deepEqual(errors, {});
  assert.deepEqual(exam, { ...VALID, topics: ["fractions", "decimals"] });
});

test("4 and 21 questions are refused, 5 and 20 are accepted", () => {
  for (const numQuestions of [4, 21]) assert.deepEqual(errorsFor({ numQuestions }), { numQuestions: "invalid" });
  for (const numQuestions of [5, 20]) assert.deepEqual(errorsFor({ numQuestions }), {});
});

test("topics are tidied up", () => {
  const { exam } = checkExamRequest({ ...VALID, topics: "fractions, , decimals ,fractions" });
  assert.deepEqual(exam.topics, ["fractions", "decimals"]);
});

test("missing values are named one by one, and no exam comes back", () => {
  const everything = {
    schoolClass: "invalid",
    subject: "missing",
    topics: "missing",
    difficulty: "invalid",
    numQuestions: "invalid",
    language: "invalid",
  };
  for (const input of [{}, null, undefined, "text", 5, []]) {
    assert.deepEqual(checkExamRequest(input), { exam: null, errors: everything });
  }
  assert.deepEqual(errorsFor({ subject: "   ", topics: " , ," }), { subject: "missing", topics: "missing" });
});

test("values that are not on the list are refused", () => {
  for (const schoolClass of ["Class 0", "Class 14", "5", 5]) assert.deepEqual(errorsFor({ schoolClass }), { schoolClass: "invalid" });
  assert.deepEqual(errorsFor({ schoolClass: "Class 13" }), {});
  assert.deepEqual(errorsFor({ difficulty: "extreme", language: "French" }), { difficulty: "invalid", language: "invalid" });
});

test("subject and topics have a longest length, and there are at most 10 topics", () => {
  const topics = (count) => Array.from({ length: count }, (_, i) => `topic ${i}`).join(",");
  assert.deepEqual(errorsFor({ subject: "ä".repeat(60), topics: "ö".repeat(80) }), {});
  assert.deepEqual(errorsFor({ subject: "ä".repeat(61), topics: "ö".repeat(81) }), { subject: "tooLong", topics: "tooLong" });
  assert.deepEqual(errorsFor({ topics: topics(10) }), {});
  assert.deepEqual(errorsFor({ topics: topics(11) }), { topics: "tooMany" });
});

test("characters the database cannot store are removed", () => {
  const { exam } = checkExamRequest({ ...VALID, subject: "Ma\u0000ths", topics: "a\u0000,\u0000" });
  assert.equal(exam.subject, "Maths");
  assert.deepEqual(exam.topics, ["a"]);
});

test("a pasted list with one topic per line becomes separate topics", () => {
  for (const topics of ["fractions\ndecimals\npercentages", "fractions\r\n\r\ndecimals,\n percentages\n"]) {
    assert.deepEqual(checkExamRequest({ ...VALID, topics }).exam.topics, ["fractions", "decimals", "percentages"]);
  }
});
