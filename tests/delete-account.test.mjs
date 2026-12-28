// Tests for deleting an account. Run with: node --test
// They use a pretend Supabase, so no real account is ever touched.
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { checkPassword } from "../lib/check-password.js";
import { deleteAccount } from "../lib/delete-account.js";
import { requestDeletion } from "../lib/request-deletion.js";
import { signInNotice } from "../lib/sign-in-notice.js";
import en from "../lib/texts/en.js";
import de from "../lib/texts/de.js";

const root = new URL("../", import.meta.url);
const PARENT = { id: "00000000-0000-4000-8000-00000000000a", email: "parent-a@example.test" };
const OTHER = "00000000-0000-4000-8000-00000000000b";
const PASSWORD = "invented-value";

// Sends a request to delete an account. "steps" lists what happened, in order.
async function send(body, { user = PARENT, userError = null, deleteError = null, admin = true, type = "application/json", failSignOut = false } = {}) {
  const steps = [];
  const logs = [];
  const supabase = {
    auth: {
      getUser: async () => ({ data: { user }, error: userError }),
      signOut: async ({ scope }) => {
        steps.push(`sign out ${scope}`);
        if (failSignOut) throw new Error("secret");
        return { error: null };
      },
    },
  };
  const adminClient = {
    auth: {
      admin: {
        deleteUser: async (id) => {
          steps.push(`delete ${id}`);
          if (deleteError instanceof Error) throw deleteError;
          return { error: deleteError };
        },
      },
    },
  };
  const check = async (email, password) => {
    steps.push(`check ${email}`);
    if (password === "no connection") return { error: { code: undefined, message: "secret" } };
    return { error: password === PASSWORD ? null : { code: "invalid_credentials" } };
  };
  const request = new Request("http://localhost/api/delete-account", {
    method: "POST",
    headers: { "Content-Type": type },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  const response = await deleteAccount(request, supabase, {
    admin: admin ? adminClient : null,
    checkPassword: check,
    log: (...parts) => logs.push(parts.join(" ")),
  });
  const text = await response.text();
  // Nothing private in the answer or in the log.
  for (const line of [text, ...logs]) assert.doesNotMatch(line, /secret|parent-a|invented-value/);
  return { status: response.status, body: JSON.parse(text), steps, logs, deleted: steps.some((step) => step.startsWith("delete")) };
}

test("the correct password deletes the account and removes the login", async () => {
  const { status, body, steps, logs } = await send({ password: PASSWORD });
  assert.equal(status, 200);
  assert.deepEqual(body, { deleted: true });
  assert.deepEqual(steps, [`check ${PARENT.email}`, `delete ${PARENT.id}`, "sign out local"]);
  assert.deepEqual(logs, []);
});

test("a wrong password deletes nothing", async () => {
  const { status, body, deleted, steps } = await send({ password: "wrong" });
  assert.equal(status, 403);
  assert.deepEqual(body, { error: "wrongPassword" });
  assert.equal(deleted, false);
  assert.ok(!steps.includes("sign out local"));
});

test("only the account of the login is deleted, whatever the request says", async () => {
  const { steps } = await send({ password: PASSWORD, id: OTHER, user_id: OTHER, userId: OTHER, email: "parent-b@example.test" });
  assert.deepEqual(steps, [`check ${PARENT.email}`, `delete ${PARENT.id}`, "sign out local"]);
});

test("without a login, nothing is checked or deleted", async () => {
  const { status, body, steps } = await send({ password: PASSWORD, id: OTHER }, { user: null });
  assert.equal(status, 401);
  assert.deepEqual(body, { error: "signedOut" });
  assert.deepEqual(steps, []);
});

test("the demo account stays, even with the correct password", async () => {
  const { status, body, steps } = await send({ password: PASSWORD }, { user: { id: OTHER, email: "Demo@example.com" } });
  assert.equal(status, 403);
  assert.deepEqual(body, { error: "demoAccount" });
  assert.deepEqual(steps, []);
});

// Another website can make the browser send a form, but not JSON.
test("anything but JSON with a password is refused", async () => {
  const cases = [
    [JSON.stringify({ password: PASSWORD }), "text/plain"],
    [`password=${PASSWORD}`, "application/x-www-form-urlencoded"],
    ["{", "application/json"],
    ["null", "application/json"],
    ...[{}, { password: "" }, { password: 5 }, { password: [PASSWORD] }, [PASSWORD]].map((body) => [JSON.stringify(body), "application/json"]),
  ];
  for (const [body, type] of cases) {
    const result = await send(body, { type });
    assert.equal(result.status, 400, body);
    assert.deepEqual(result.body, { error: "invalid" });
    assert.deepEqual(result.steps, []);
  }
});

test("without the secret key, deleting is not available and the log names the setting", async () => {
  const { status, body, steps, logs } = await send({ password: PASSWORD }, { admin: false });
  assert.equal(status, 503);
  assert.deepEqual(body, { error: "unavailable" });
  assert.deepEqual(steps, []);
  assert.match(logs.join(), /SUPABASE_SECRET_KEY/);
});

test("if the service fails, the parent stays signed in and can try again", async () => {
  for (const deleteError of [{ code: "unexpected_failure", message: "secret" }, new Error("secret")]) {
    const { status, body, steps, logs } = await send({ password: PASSWORD }, { deleteError });
    assert.equal(status, 500);
    assert.deepEqual(body, { error: "tryAgain" });
    assert.ok(!steps.includes("sign out local"));
    assert.equal(logs.length, 1);
  }
  // No connection while checking the password or the login is neither "wrong"
  // nor "signed out".
  const unchecked = await send({ password: "no connection" });
  assert.deepEqual([unchecked.status, unchecked.body.error, unchecked.deleted], [500, "tryAgain", false]);
  const offline = await send({ password: PASSWORD }, { user: null, userError: { name: "AuthRetryableFetchError" } });
  assert.deepEqual([offline.status, offline.body.error, offline.deleted], [500, "tryAgain", false]);
});

test("a deleted account counts as deleted, also after a double click or a failed sign-out", async () => {
  const twice = await send({ password: PASSWORD }, { deleteError: { code: "user_not_found" } });
  assert.deepEqual([twice.status, twice.body], [200, { deleted: true }]);
  const stuck = await send({ password: PASSWORD }, { failSignOut: true });
  assert.deepEqual([stuck.status, stuck.body], [200, { deleted: true }]);
});

// Regression: when the answer got lost, the page said that the account still
// existed, and a second try asked to sign in to an account that was gone.
test("a second try after a lost answer says that the account is deleted", async () => {
  const again = await send({ password: PASSWORD }, { user: null, userError: { code: "user_not_found" } });
  assert.deepEqual([again.status, again.body, again.steps], [200, { deleted: true }, ["sign out local"]]);
});

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("without an answer, the page does not claim that the account still exists", async () => {
  const answers = [
    [async () => { throw new TypeError("no connection"); }, { error: "noAnswer" }],
    [async () => new Response("<h1>Timeout</h1>", { status: 504 }), { error: "noAnswer" }],
    [async () => Response.json({ error: "wrongPassword" }, { status: 403 }), { error: "wrongPassword" }],
    [async () => Response.json({ deleted: true }), {}],
  ];
  for (const [fetch, expected] of answers) {
    globalThis.fetch = fetch;
    assert.deepEqual(await requestDeletion(PASSWORD), expected);
  }
  assert.match(en.account.deleting.errors.noAnswer, /not clear whether/);
  assert.match(de.account.deleting.errors.noAnswer, /nicht klar, ob/);
});

// Also used for changing the password.
test("the password is checked on a separate login, which is ended again", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://pretend.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "pretend";
  const calls = [];
  globalThis.fetch = async (address, { body }) => {
    const { pathname, search } = new URL(address);
    calls.push(`${pathname}${search}`);
    if (!pathname.endsWith("/token")) return new Response(null, { status: 204 });
    return JSON.parse(body).password === PASSWORD
      ? Response.json({ access_token: "a.b.c", refresh_token: "r", token_type: "bearer", expires_in: 3600, user: PARENT })
      : Response.json({ code: "invalid_credentials", message: "wrong" }, { status: 400, headers: { "x-supabase-api-version": "2024-01-01" } });
  };
  assert.equal((await checkPassword(PARENT.email, "wrong")).error.code, "invalid_credentials");
  assert.deepEqual(calls.splice(0), ["/auth/v1/token?grant_type=password"]);
  assert.equal((await checkPassword(PARENT.email, PASSWORD)).error, null);
  assert.deepEqual(calls, ["/auth/v1/token?grant_type=password", "/auth/v1/logout?scope=local"]);
});

test("the sign-in page explains only what it knows", () => {
  for (const { login } of [en, de]) {
    assert.ok(login.deleted && login.idle);
    assert.equal(signInNotice("deleted", login), login.deleted);
    assert.equal(signInNotice("idle", login), login.idle);
    for (const reason of [null, "", "DELETED", "constructor", "title", "<b>hello</b>"]) assert.equal(signInNotice(reason, login), null);
  }
});

// Regression: Edge showed two eyes in every password field.
test("a password field has only the eye of PrepPilot", () => {
  assert.match(readFileSync(new URL("components/password-field.js", root), "utf8"), /\[&::-ms-reveal\]:hidden/);
});

test("the last button says what it does", () => {
  assert.equal(en.account.deleting.delete, "Delete account");
  assert.equal(de.account.deleting.delete, "Konto löschen");
});

test("everything clickable shows a hand", () => {
  const css = readFileSync(new URL("app/globals.css", root), "utf8");
  const [, selectors] = css.match(/([^{}]*)\{\s*cursor: pointer;/);
  for (const part of ["a[href]", "button:not(:disabled)", "select:not(:disabled)", 'input[type="checkbox"]:not(:disabled)']) assert.ok(selectors.includes(part), part);
});

function sourceFiles(folder) {
  return readdirSync(new URL(folder, root), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.jsx?$/.test(entry.name))
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("\\", "/"));
}

test("the secret key is read in one file, which only the API route uses", () => {
  const files = ["app/", "components/", "lib/"].flatMap(sourceFiles).map((path) => ({ path, text: readFileSync(path, "utf8") }));
  const readers = files.filter(({ text }) => /process\.env\.SUPABASE_SECRET_KEY/.test(text));
  assert.deepEqual(readers.map(({ path }) => path.split("/").slice(-3).join("/")), ["lib/supabase/admin.js"]);
  assert.match(readers[0].text, /^import "server-only";$/m);
  const users = files.filter(({ text }) => /supabase\/admin"/.test(text));
  assert.deepEqual(users.map(({ path }) => path.split("/").slice(-3).join("/")), ["api/delete-account/route.js"]);
});

test("the account page offers deleting to every parent except the demo account", () => {
  const page = readFileSync(new URL("app/[lang]/(app)/account/page.js", root), "utf8");
  const [demo, own] = page.split("isDemoAccount(data.user) ? (")[1].split(") : (");
  assert.doesNotMatch(demo, /DeleteAccount/);
  assert.match(own, /<DeleteAccount /);
  for (const { account } of [en, de]) {
    for (const error of ["invalid", "wrongPassword", "demoAccount", "signedOut", "unavailable", "tryAgain"]) assert.ok(account.deleting.errors[error], error);
  }
  assert.match(en.account.demoNote, /deleted/);
  assert.match(de.account.demoNote, /löschen/);
});
