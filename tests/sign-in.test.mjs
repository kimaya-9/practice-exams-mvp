// Tests that signing in starts the 5 hours at once, with a pretend Supabase and
// Next.js. Run with: node --test
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const root = new URL("../", import.meta.url);
const fakes = {
  "next/headers": "export const cookies = async () => globalThis.fake.cookies; export const headers = async () => globalThis.fake.headers;",
  "next/navigation": "export const redirect = (address) => { throw new Error('goes to ' + address); };",
  "@/lib/supabase/server": "export const createClient = async () => globalThis.fake.supabase;",
  "@/lib/texts/request": "export const getRequestTexts = async () => ({ messages: { wrongLogin: 'wrong', confirmEmail: 'confirm' }, passwordField: {} });",
};
registerHooks({
  resolve(name, context, next) {
    if (fakes[name]) return { url: `data:text/javascript,${encodeURIComponent(fakes[name])}`, shortCircuit: true };
    if (name.startsWith("@/")) return next(new URL(`${name.slice(2)}.js`, root).href, context);
    return next(name, context);
  },
});
const { signIn, signUp } = await import(new URL("app/[lang]/(public)/actions.js", root));

let stored;
let answer;
beforeEach(() => {
  stored = [];
  answer = { data: { session: {} }, error: null };
  globalThis.fake = {
    cookies: { set: (cookie) => stored.push(cookie) },
    headers: new Headers({ origin: "https://preppilot.test" }),
    supabase: { auth: { signInWithPassword: async () => answer, signUp: async () => answer } },
  };
});

function form(next = "/exams/1") {
  const data = new FormData();
  for (const [name, value] of Object.entries({ email: "parent@example.com", password: "invented-value1", next })) data.set(name, value);
  return data;
}

function assertStarted() {
  assert.deepEqual(stored.map(({ name, httpOnly, secure }) => [name, httpOnly, secure]), [["last-use", true, true]]);
  assert.ok(Date.now() - Number(stored[0].value) < 5000);
}

// Regression test: the time was only stored with the next page. A parent who
// signed in and left that page open was never signed out.
test("signing in stores the time of the last use at once", async () => {
  await assert.rejects(signIn({}, form()), /goes to \/exams\/1/);
  assertStarted();
});

test("signing up does the same", async () => {
  await assert.rejects(signUp({}, form()), /goes to \//);
  assertStarted();
});

test("without a login, no time is stored", async () => {
  answer = { data: { session: null }, error: new Error("wrong") };
  assert.equal((await signIn({}, form())).error, "wrong");
  answer = { data: { session: null }, error: null };
  assert.equal((await signUp({}, form())).message, "confirm");
  assert.deepEqual(stored, []);
});
