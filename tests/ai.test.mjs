// Tests for creating questions. Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkQuestions, generateQuestions } from "../lib/ai.js";

const exam = (changes) => ({ topics: ["fractions"], numQuestions: 5, language: "English", ...changes });
const codeOf = (code) => (error) => error.code === code;

test("demo mode creates exactly the requested number of questions", async () => {
  for (const numQuestions of [5, 7, 20]) {
    const questions = await generateQuestions(exam({ numQuestions }), "demo");
    assert.equal(questions.length, numQuestions);
    assert.ok(questions.every(({ question, answer }) => question && answer));
  }
});

test("sample questions are marked and name the topic, in both languages", async () => {
  const english = await generateQuestions(exam(), "demo");
  assert.ok(english.every(({ question }) => question.startsWith("Sample question") && question.includes("fractions")));

  const german = await generateQuestions(exam({ language: "German", topics: ["Nomen"] }), "demo");
  assert.ok(german.every(({ question }) => question.startsWith("Beispielfrage") && question.includes("Nomen")));
});

test("every topic is used when there are enough questions", async () => {
  const topics = ["fractions", "decimals", "area"];
  const questions = await generateQuestions(exam({ topics }), "demo");
  for (const topic of topics) assert.ok(questions.some(({ question }) => question.includes(topic)), topic);
});

test("without a setting, demo mode is used and no AI service is called", async (t) => {
  const fetchFn = t.mock.method(globalThis, "fetch", () => assert.fail("contacted a service"));
  for (const mode of [undefined, ""]) assert.equal((await generateQuestions(exam(), mode)).length, 5);
  assert.equal(fetchFn.mock.callCount(), 0);
});

test("any other mode creates nothing", async () => {
  for (const mode of ["live", "Demo", "off"]) {
    await assert.rejects(generateQuestions(exam(), mode), codeOf("unavailable"), mode);
  }
});

test("an unusable result is refused", () => {
  const good = { question: "2 + 2?", answer: "4" };
  const bad = [null, undefined, "text", {}, [], [good], [good, good, good], [good, null], [good, { question: "2 + 2?" }], [good, { question: " ", answer: "4" }], [good, { question: "2 + 2?", answer: 4 }]];
  for (const result of bad) assert.throws(() => checkQuestions(result, 2), codeOf("unusable"), JSON.stringify(result));
});

test("a usable result keeps only question and answer", () => {
  assert.deepEqual(checkQuestions([{ question: " 2 + 2? ", answer: "4\n", id: "x" }], 1), [{ question: "2 + 2?", answer: "4" }]);
});
