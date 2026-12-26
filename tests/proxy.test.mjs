// Tests for the automatic sign-out in proxy.js and /auth/confirm, with a
// pretend Supabase. Run with: node --test
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { generateKeyPairSync, sign } from "node:crypto";

// Next.js understands "@/lib/…" and "next/server"; plain Node needs a hint.
const root = new URL("../", import.meta.url);
const fakeClient = "data:text/javascript,export const createClient = async () => globalThis.fakeSupabase;";
registerHooks({
  resolve(name, context, next) {
    if (name === "@/lib/supabase/server") return { url: fakeClient, shortCircuit: true };
    if (name.startsWith("@/")) return next(new URL(`${name.slice(2)}.js`, root).href, context);
    if (name === "next/server") return next("next/server.js", context);
    return next(name, context);
  },
});
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test";

const { proxy } = await import("../proxy.js");
const { GET: confirm } = await import("../app/auth/confirm/route.js");
const { NextRequest } = await import("next/server.js");

const LOGIN = "sb-abc-auth-token";
const HOUR = 60 * 60 * 1000;
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const user = { id: "parent-1", aud: "authenticated", email: "parent@example.com" };

let calls;
let online;
let refuseRenewal;
let endedElsewhere;
globalThis.fetch = async (input) => {
  const url = new URL(input.url ?? input);
  calls.push(url.pathname + url.search);
  if (!online) throw new TypeError("fetch failed");
  if (refuseRenewal && url.pathname.endsWith("/token")) {
    return Response.json({ code: "refresh_token_not_found", message: "Invalid Refresh Token" }, { status: 400 });
  }
  if (url.pathname.endsWith("/token")) return Response.json(session(3600, "renewed"));
  if (url.pathname.endsWith("/jwks.json")) return Response.json({ keys: [publicKey] });
  if (endedElsewhere && url.pathname.endsWith("/user")) {
    return Response.json({ error_code: "session_not_found", msg: "ended" }, { status: 403 });
  }
  return url.pathname.endsWith("/logout") ? new Response(null, { status: 204 }) : Response.json(user);
};
beforeEach(() => {
  calls = [];
  online = true;
  refuseRenewal = false;
  endedElsewhere = false;
});

// Like the real project: the app can check such a login without asking Supabase.
const keys = generateKeyPairSync("ec", { namedCurve: "P-256" });
const publicKey = { ...keys.publicKey.export({ format: "jwk" }), kid: "key-1", alg: "ES256", use: "sig", key_ops: ["verify"] };
function signedSession() {
  const stored = session(3600);
  const text = `${encode({ alg: "ES256", typ: "JWT", kid: "key-1" })}.${stored.access_token.split(".")[1]}`;
  const signature = sign("sha256", Buffer.from(text), { key: keys.privateKey, dsaEncoding: "ieee-p1363" });
  return { ...stored, access_token: `${text}.${signature.toString("base64url")}` };
}

function session(seconds, refreshToken = "r") {
  const expires = Math.floor(Date.now() / 1000) + seconds;
  const token = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: user.id, exp: expires })}.${encode("x")}`;
  return { access_token: token, refresh_token: refreshToken, token_type: "bearer", expires_in: seconds, expires_at: expires, user };
}

// hours: since the last use; null: no time is stored.
async function open(path, { hours = null, signedIn = true, method = "GET", expiresIn = 3600, headers = {}, login = session(expiresIn) } = {}) {
  const cookies = [];
  if (signedIn) cookies.push(`${LOGIN}=base64-${encode(login)}`);
  if (hours !== null) cookies.push(`last-use=${Date.now() - hours * HOUR}`);
  const request = new NextRequest(`https://preppilot.test${path}`, { method, headers: { ...headers, cookie: cookies.join("; ") } });
  const response = await proxy(request);
  const target = response.headers.get("location");
  return {
    request,
    response,
    goesTo: target && target.replace("https://preppilot.test", ""),
    login: response.cookies.get(LOGIN),
    lastUse: response.cookies.get("last-use"),
  };
}

function assertSignedOut({ login, lastUse }) {
  assert.equal(login?.value, "", "login cookie is still there");
  assert.equal(lastUse?.value, "", "time of last use is still there");
}

test("after a long break, a page goes to the sign-in page", async () => {
  const result = await open("/exams/new", { hours: 6 });
  assert.equal(result.goesTo, "/login?next=%2Fexams%2Fnew&reason=idle");
  assertSignedOut(result);
  // Only this device: the parent's phone stays signed in.
  assert.ok(calls.some((call) => call.endsWith("/logout?scope=local")), calls.join());
});

test("after a long break, the start address and /login explain it too", async () => {
  for (const path of ["/", "/login", "/signup", "/welcome"]) {
    const result = await open(path, { hours: 6 });
    assert.equal(result.goesTo, "/login?next=%2F&reason=idle", path);
    assertSignedOut(result);
  }
});

test("after a short break, the parent stays signed in and the time is renewed", async () => {
  const { goesTo, login, lastUse } = await open("/exams/new", { hours: 4 });
  assert.equal(goesTo, null);
  assert.equal(login, undefined);
  assert.ok(Date.now() - Number(lastUse.value) < 5000);
  assert.equal(lastUse.httpOnly, true);
  assert.equal(lastUse.secure, true);
});

test("a login without a stored time stays signed in", async () => {
  const { goesTo, lastUse } = await open("/account");
  assert.equal(goesTo, null);
  assert.ok(Number(lastUse.value) > 0);
});

test("the time is not written again within a minute", async () => {
  assert.equal((await open("/account", { hours: 0 })).lastUse, undefined);
});

test("without a login, the old time is deleted without an explanation", async () => {
  const page = await open("/login", { hours: 20, signedIn: false });
  assert.equal(page.goesTo, null);
  assert.equal(page.lastUse.value, "");
  assert.equal(page.request.cookies.has("last-use"), false);
  assert.equal((await open("/account", { hours: 20, signedIn: false })).goesTo, "/login?next=%2Faccount");
});

test("saving after a long break gets no redirect, but the login is gone", async () => {
  const result = await open("/api/generate", { hours: 6, method: "POST" });
  assert.equal(result.goesTo, null);
  assertSignedOut(result);
  // The code behind the address must not see the login any more either.
  assert.ok(!result.request.cookies.get(LOGIN)?.value);
});

test("signs out even if Supabase cannot be reached", async () => {
  online = false;
  const result = await open("/account", { hours: 6 });
  assert.equal(result.goesTo, "/login?next=%2Faccount&reason=idle");
  assertSignedOut(result);
});

test("an outage does not delete the time of a login that still exists", async () => {
  online = false;
  assert.equal((await open("/account", { hours: 1 })).lastUse, undefined);
});

test("the password pages open signed out after a long break", async () => {
  const result = await open("/reset-password?error=link", { hours: 6 });
  assert.equal(result.goesTo, null);
  assertSignedOut(result);
});

test("proxy.js leaves email links alone", async () => {
  const { goesTo, login, lastUse } = await open("/auth/confirm?code=1", { hours: 6 });
  assert.deepEqual([goesTo, login, lastUse], [null, undefined, undefined]);
});

test("only an accepted email link starts a new time", async () => {
  const link = (error) => {
    globalThis.fakeSupabase = { auth: { exchangeCodeForSession: async () => ({ error }) } };
    return confirm(new NextRequest("https://preppilot.test/auth/confirm?code=1&next=/reset-password"));
  };
  const accepted = await link(null);
  assert.equal(accepted.headers.get("location"), "https://preppilot.test/reset-password");
  assert.equal(accepted.cookies.get("last-use")?.value, "");

  const refused = await link(new Error("expired"));
  assert.match(refused.headers.get("location"), /error=link$/);
  assert.equal(refused.cookies.get("last-use"), undefined);
});

test("an open page can ask whether the 5 hours are over", async () => {
  const ask = async (options) => {
    const result = await open("/api/last-use", options);
    return { ...result, answer: await result.response.json() };
  };
  const idle = await ask({ hours: 6 });
  assert.deepEqual(idle.answer, { state: "idle" });
  assertSignedOut(idle);

  // Asking is not using: otherwise an open page would keep itself signed in.
  const inUse = await ask({ hours: 4 });
  assert.deepEqual(inUse.answer, { state: "signedIn" });
  assert.deepEqual([inUse.login, inUse.lastUse], [undefined, undefined]);

  assert.deepEqual((await ask({ signedIn: false })).answer, { state: "signedOut" });

  // During an outage nobody is sent to the sign-in page by mistake.
  online = false;
  assert.deepEqual((await ask({ hours: 1 })).answer, { state: "signedIn" });
});

// Supabase renews every login after an hour. The new login must reach the
// browser together with the new time, or the parent is signed out by mistake.
test("a login that Supabase renews after a short break is kept", async () => {
  for (const path of ["/", "/account", "/api/generate", "/api/last-use"]) {
    const { goesTo, login, lastUse } = await open(path, { hours: 4, expiresIn: -3 * 3600 });
    assert.equal(goesTo, null, path);
    const saved = JSON.parse(Buffer.from(login.value.replace("base64-", ""), "base64url").toString());
    assert.equal(saved.refresh_token, "renewed", path);
    if (path !== "/api/last-use") assert.ok(Date.now() - Number(lastUse.value) < 5000, path);
  }
});

test("an outage does not end a login that needs renewing", async (t) => {
  online = false;
  // Supabase waits up to 25 seconds between its attempts; the test does not.
  const wait = globalThis.setTimeout;
  t.mock.method(globalThis, "setTimeout", (run, _ms, ...args) => wait(run, 0, ...args));
  const { login, lastUse } = await open("/account", { hours: 1, expiresIn: -60 });
  assert.deepEqual([login, lastUse], [undefined, undefined]);
});

// Regression test: the wanted page was lost if the parent had already signed in
// in another tab and loaded the sign-in page again.
test("a signed-in parent on /login goes to the wanted page", async () => {
  const from = async (path) => (await open(path, { hours: 1 })).goesTo;
  assert.equal(await from("/login?next=%2Fexams%2F1%3Fa%3Db&reason=idle"), "/exams/1?a=b");
  assert.equal(await from("/login"), "/");
  assert.equal(await from("/signup"), "/");
  assert.equal(await from("/welcome?next=%2Faccount"), "/");
  // Never to another website.
  assert.equal(await from("/login?next=https%3A%2F%2Fevil.example"), "/");
  assert.equal(await from("/login?next=%2F%2Fevil.example"), "/");
});

// After 5 hours the login token has always expired (it lasts one hour), so
// Supabase may renew it while signing out. The renewed login must not survive.
test("signing out after a long break also works with an expired login token", async () => {
  for (const isOnline of [true, false]) {
    online = isOnline;
    const wait = globalThis.setTimeout;
    globalThis.setTimeout = (run, _ms, ...args) => wait(run, 0, ...args);
    const result = await open("/account", { hours: 6, expiresIn: -5 * 3600 }).finally(() => (globalThis.setTimeout = wait));
    assert.equal(result.goesTo, "/login?next=%2Faccount&reason=idle");
    assertSignedOut(result);
    const logins = result.response.headers.getSetCookie().filter((cookie) => cookie.startsWith(LOGIN));
    assert.ok(logins.every((cookie) => /^[^=]+=;/.test(cookie)), "a login is sent to the browser");
  }
});

// Regression tests from the review of the automatic sign-out.
test("a tab on /login keeps the wanted page after a long break", async () => {
  const from = async (path) => (await open(path, { hours: 6 })).goesTo;
  assert.equal(await from("/login?next=%2Fexams%2F1"), "/login?next=%2Fexams%2F1&reason=idle");
  assert.equal(await from("/login?next=https%3A%2F%2Fevil.example"), "/login?next=%2F&reason=idle");
});

test("an open page learns at once that Supabase has ended the login", async () => {
  refuseRenewal = true;
  const { response, login } = await open("/api/last-use", { hours: 1, expiresIn: -60 });
  assert.equal(login.value, "");
  assert.deepEqual(await response.json(), { state: "signedOut" });
});

test("the account page does not send a parent to /login and back forever", () => {
  // proxy.js can still see a login that was ended on another device, because
  // its token stays valid for up to an hour, and goes from /login to "next".
  const page = readFileSync(new URL("app/[lang]/(app)/account/page.js", root), "utf8");
  assert.doesNotMatch(page, /redirect\(["'`]\/login\?next/);
});

// A redirect would replace the page and lose what the parent typed, so the
// code that saves answers "signed out" itself.
test("saving on a page gets no redirect when signed out", async () => {
  const save = { method: "POST", headers: { "next-action": "abc" } };
  const idle = await open("/exams/1", { hours: 6, ...save });
  assert.equal(idle.goesTo, null);
  assertSignedOut(idle);
  assert.ok(!idle.request.cookies.get(LOGIN)?.value);
  assert.equal((await open("/exams/1", { signedIn: false, ...save })).goesTo, null);
  // Only for saving: pages still redirect.
  assert.equal((await open("/exams/1", { signedIn: false, headers: save.headers })).goesTo, "/login?next=%2Fexams%2F1");
});

// Next.js builds the page again after an action if it finds this header.
function assertPageStays({ headers }) {
  assert.match(headers.get("set-cookie"), new RegExp(`${LOGIN}=;`), "the browser must delete the login");
  assert.equal(headers.get("x-middleware-set-cookie"), null);
}

// Regression: only the action noticed it, so the page was built again without a
// login and the typed text was gone.
test("saving notices a login that was ended on another device", async () => {
  endedElsewhere = true;
  const login = signedSession();
  const page = await open("/exams/1", { login });
  assert.deepEqual([page.goesTo, page.login], [null, undefined], "the app alone cannot know it");
  const save = await open("/exams/1", { login, method: "POST", headers: { "next-action": "abc" } });
  assert.equal(save.goesTo, null);
  assert.equal(save.login?.value, "");
  assert.ok(!save.request.cookies.get(LOGIN)?.value, "the action must not see the login");
  assertPageStays(save.response);
  // The same after the 5 hours without use.
  assertPageStays((await open("/exams/1", { hours: 6, method: "POST", headers: { "next-action": "abc" } })).response);
});

test("typing tells the app that it is in use", async () => {
  const { response, lastUse } = await open("/api/last-use", { hours: 4, method: "POST" });
  assert.ok(Date.now() - Number(lastUse.value) < 5000);
  assert.deepEqual(await response.json(), { state: "signedIn" });
  assertSignedOut(await open("/api/last-use", { hours: 6, method: "POST" }));
});
