// Tests for the answer of /api/generate. Run with: node --test
// They use a small fake database, so no login or real database is needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createExam } from "../lib/create-exam.js";

const VALID = {
  schoolClass: "Class 5",
  subject: "Mathematics",
  topics: "fractions, decimals",
  difficulty: "medium",
  numQuestions: 7,
  language: "German",
};

// failOn: "exams", "questions" or "undo".
function fakeSupabase({ user = { id: "parent-1" }, failOn = [] } = {}) {
  const saved = { exams: [], questions: [] };
  const answer = (step, data = null) =>
    failOn.includes(step) ? { data: null, error: { code: "XX000", message: "secret topic" } } : { data, error: null };
  return {
    saved,
    auth: { getUser: async () => ({ data: { user } }) },
    from: (table) => ({
      insert(rows) {
        const result = answer(table, { id: "exam-1" });
        if (!result.error) saved[table].push(...[rows].flat());
        return Object.assign(Promise.resolve(result), { select: () => ({ single: async () => result }) });
      },
      delete: () => ({
        eq: async (column, value) => {
          assert.deepEqual([table, column, value], ["exams", "id", "exam-1"]);
          const result = answer("undo");
          if (!result.error) saved.exams.length = 0;
          return result;
        },
      }),
    }),
  };
}

async function send(body, { database, mode = "demo", type = "application/json" } = {}) {
  const supabase = fakeSupabase(database);
  const logs = [];
  const request = new Request("http://localhost/api/generate", {
    method: "POST",
    headers: { "Content-Type": type },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  const response = await createExam(request, supabase, { mode, log: (...parts) => logs.push(parts.join(" ")) });
  return { status: response.status, body: await response.json(), saved: supabase.saved, logs };
}

const NOTHING = { exams: [], questions: [] };

test("a valid request saves a draft of this parent with all questions", async () => {
  const { status, body, saved, logs } = await send({ ...VALID, ownerId: "parent-2", owner_id: "parent-2", status: "approved" });
  assert.equal(status, 201);
  assert.deepEqual(body, { id: "exam-1" });
  assert.deepEqual(saved.exams, [
    {
      owner_id: "parent-1",
      school_class: "Class 5",
      subject: "Mathematics",
      topics: ["fractions", "decimals"],
      difficulty: "medium",
      num_questions: 7,
      language: "German",
      status: "draft",
      version: 1,
    },
  ]);
  assert.deepEqual(saved.questions.map(({ number }) => number), [1, 2, 3, 4, 5, 6, 7]);
  assert.ok(saved.questions.every(({ exam_id, question, answer }) => exam_id === "exam-1" && question && answer));
  assert.deepEqual(logs, []);
});

test("401 without a login, even if the values are wrong too", async () => {
  for (const body of [VALID, {}]) {
    const { status, saved } = await send(body, { database: { user: null } });
    assert.equal(status, 401);
    assert.deepEqual(saved, NOTHING);
  }
});

test("400 for wrong values, with an error word per field", async () => {
  for (const numQuestions of [4, 21]) {
    const { status, body, saved } = await send({ ...VALID, numQuestions });
    assert.equal(status, 400);
    assert.deepEqual(body, { error: "invalid", fields: { numQuestions: "invalid" } });
    assert.deepEqual(saved, NOTHING);
  }
});

test("400 for anything that is not JSON", async () => {
  assert.equal((await send("not json")).status, 400);
  assert.equal((await send("null")).status, 400);
  // Other websites can send text on a parent's behalf, but not JSON.
  assert.equal((await send(VALID, { type: "text/plain" })).status, 400);
});

test("a mode that is not available creates nothing", async () => {
  const { status, body, saved } = await send(VALID, { mode: "live" });
  assert.equal(status, 503);
  assert.deepEqual(body, { error: "unavailable" });
  assert.deepEqual(saved, NOTHING);
});

test("nothing remains when the exam or its questions cannot be saved", async () => {
  for (const step of ["exams", "questions"]) {
    const { status, body, saved } = await send(VALID, { database: { failOn: [step] } });
    assert.equal(status, 500);
    assert.deepEqual(body, { error: "tryAgain" });
    assert.deepEqual(saved, NOTHING);
  }
});

test("a failed undo is logged with the exam id, but without the parent's text", async () => {
  const { status, logs } = await send(VALID, { database: { failOn: ["questions", "undo"] } });
  assert.equal(status, 500);
  assert.equal(logs.length, 2);
  assert.match(logs[1], /exam-1/);
  assert.doesNotMatch(logs.join(), /secret topic|fractions|Mathematics/);
});

// Another version. stored: Version 1 to 2 of an exam; taken: numbers that
// another device saves in between.
const OLD_ID = "3f2b8c1e-6a4d-4e0f-9b7a-0123456789ab";
const OLD = { series_id: "series-1", school_class: "Class 5", subject: "Englisch", topics: ["past tense"], difficulty: "easy", num_questions: 5, language: "English" };

function versionsDatabase({ user = { id: "parent-1" }, exam = OLD, versions = [1, 2], taken = [], readError = null } = {}) {
  const saved = { exams: [], questions: [] };
  const numbers = [...versions];
  return {
    saved,
    auth: { getUser: async () => ({ data: { user } }) },
    from: (table) => ({
      select: () => ({ eq: (column, value) => ({
        maybeSingle: async () => ({ data: readError || value !== OLD_ID ? null : exam, error: readError }),
        order: () => ({ limit: async () => {
          assert.deepEqual([column, value], ["series_id", "series-1"]);
          return { data: [{ version: Math.max(...numbers) }], error: null };
        } }),
      }) }),
      insert(rows) {
        let result = { data: { id: "exam-new" }, error: null };
        if (table === "exams" && taken.includes(rows.version)) {
          numbers.push(rows.version);
          result = { data: null, error: { code: "23505" } };
        } else saved[table].push(...[rows].flat());
        return Object.assign(Promise.resolve(result), { select: () => ({ single: async () => result }) });
      },
    }),
  };
}

async function sendVersion(database, body = { versionOf: OLD_ID }) {
  const supabase = versionsDatabase(database);
  const request = new Request("http://localhost/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const response = await createExam(request, supabase, { mode: "demo", log: () => {} });
  return { status: response.status, body: await response.json(), saved: supabase.saved };
}

test("another version has the same settings and the next number", async () => {
  // Settings sent by the browser are ignored.
  const { status, body, saved } = await sendVersion({}, { versionOf: OLD_ID, version: 9, subject: "x", numQuestions: 20 });
  assert.equal(status, 201);
  assert.deepEqual(body, { id: "exam-new" });
  assert.deepEqual(saved.exams, [{ owner_id: "parent-1", ...OLD, status: "draft", version: 3 }]);
  assert.deepEqual(saved.questions.map(({ number }) => number), [1, 2, 3, 4, 5]);
});

test("a number that another device just took is skipped, once", async () => {
  const { status, saved } = await sendVersion({ taken: [3] });
  assert.equal(status, 201);
  assert.deepEqual(saved.exams.map(({ version }) => version), [4]);
  const twice = await sendVersion({ taken: [3, 4] });
  assert.equal(twice.status, 500);
  assert.deepEqual(twice.saved, NOTHING);
});

// Regression: the questions made for the number that was taken were saved again
// under the next number, so two versions had the same questions.
test("after a number was taken, the next version gets its own questions", async () => {
  const texts = ({ saved }) => saved.questions.map(({ question }) => question);
  const third = texts(await sendVersion());
  const fourth = texts(await sendVersion({ versions: [1, 2, 3] }));
  const retried = texts(await sendVersion({ taken: [3] }));
  assert.deepEqual(retried, fourth);
  assert.ok(retried.every((question) => !third.includes(question)));
});

test("no version without a login or of an exam that the parent does not have", async () => {
  const cases = [
    [{ user: null }, OLD_ID, 401, "signedOut"],
    [{ exam: null }, OLD_ID, 404, "notFound"],
    [{}, "abc", 404, "notFound"],
    [{}, { id: OLD_ID }, 404, "notFound"],
    [{ readError: { code: "XX000" } }, OLD_ID, 500, "tryAgain"],
  ];
  for (const [database, versionOf, status, error] of cases) {
    const answer = await sendVersion(database, { versionOf });
    assert.deepEqual([answer.status, answer.body, answer.saved], [status, { error }, NOTHING]);
  }
});
