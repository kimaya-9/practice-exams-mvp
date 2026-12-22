// Tests for the database check behind /api/health.
// Run with: node --test
// Every test passes in a fake "fetch", so no real database or key is needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkDatabase } from "../lib/health.js";

const settings = { url: "https://db.example", publishableKey: "test-key" };

// Runs the check against a fake answer and collects what it writes to the log.
async function run(fetchFn, extra = {}) {
  const logs = [];
  const result = await checkDatabase({
    ...settings,
    fetchFn,
    log: (line) => logs.push(line),
    ...extra,
  });
  return { result, logs };
}

const answer = (status, body) => async () => Response.json(body, { status });

test("healthy: the database refuses to show exams to a stranger", async () => {
  const { result, logs } = await run(answer(401, { code: "42501", message: "permission denied" }));
  assert.equal(result, "ok");
  assert.deepEqual(logs, []);
});

test("asks for one exam id with the public key and never from a cache", async () => {
  let seen;
  await run(async (url, options) => {
    seen = { url: String(url), options };
    return Response.json({ code: "42501" }, { status: 401 });
  });
  assert.equal(seen.url, "https://db.example/rest/v1/exams?select=id&limit=1");
  assert.equal(seen.options.headers.apikey, "test-key");
  assert.equal(seen.options.cache, "no-store");
});

test("error: exams are open to strangers", async () => {
  const { result, logs } = await run(answer(200, []));
  assert.equal(result, "error");
  assert.equal(logs.length, 1);
});

test("error: the key is wrong", async () => {
  const { result } = await run(answer(401, { message: "Invalid API key" }));
  assert.equal(result, "error");
});

test("error: the exams table is missing", async () => {
  const { result, logs } = await run(answer(404, { code: "PGRST205" }));
  assert.equal(result, "error");
  assert.match(logs[0], /PGRST205/);
});

test("error: the answer is not JSON, e.g. an outage page", async () => {
  const { result } = await run(async () => new Response("<h1>Down</h1>", { status: 502 }));
  assert.equal(result, "error");
});

test("error: the database cannot be reached, and the log shows no key or address", async () => {
  const { result, logs } = await run(async () => {
    throw new TypeError("fetch failed for https://db.example with test-key");
  });
  assert.equal(result, "error");
  assert.doesNotMatch(logs.join(), /test-key|db\.example/);
});

test("error: the database is too slow", async () => {
  // Never answers by itself; only stops when the check gives up.
  const neverAnswers = (_url, { signal }) =>
    new Promise((_resolve, reject) => {
      const keepAlive = setTimeout(() => reject(new Error("the check never gave up")), 2000);
      signal.addEventListener("abort", () => {
        clearTimeout(keepAlive);
        reject(signal.reason);
      });
    });
  const { result, logs } = await run(neverAnswers, { timeoutMs: 20 });
  assert.equal(result, "error");
  assert.match(logs[0], /timeout/);
});
