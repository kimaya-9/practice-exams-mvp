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

test("there are 15 kinds per language, all marked and different", async () => {
  for (const [language, question, answer] of [["English", "Sample question: ", "Sample answer: "], ["German", "Beispielfrage: ", "Beispielantwort: "]]) {
    const questions = await generateQuestions(exam({ language, numQuestions: 15 }), "demo");
    assert.equal(new Set(questions.map((item) => item.question)).size, 15);
    for (const item of questions) {
      assert.ok(item.question.startsWith(question) && item.answer.startsWith(answer), item.question);
      assert.ok(item.question.includes("fractions"), item.question);
    }
  }
});

test("another version starts with other kinds", async () => {
  const ask = async (changes) => (await generateQuestions(exam(changes), "demo")).map(({ question }) => question);
  const shared = (a, b) => a.filter((question) => b.includes(question)).length;
  const [first, second, third] = await Promise.all([1, 2, 3].map((version) => ask({ version })));
  assert.deepEqual(first, await ask({}));
  assert.deepEqual([shared(first, second), shared(second, third), shared(first, third)], [0, 0, 0]);
  // 15 kinds are not enough for 10 + 10 questions: the 5 unused ones come first.
  const [ten, nextTen] = await Promise.all([1, 2].map((version) => ask({ version, numQuestions: 10 })));
  assert.equal(shared(nextTen.slice(0, 5), ten), 0);
  const topics = ["fractions", "decimals"];
  assert.equal(shared(await ask({ topics, version: 1 }), await ask({ topics, version: 2 })), 0);
});
