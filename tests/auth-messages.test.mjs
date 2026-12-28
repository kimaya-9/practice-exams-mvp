// Tests for the password rule and for the messages of the sign-up, sign-in and
// password forms, with a pretend Supabase and Next.js. Run with: node --test
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import en from "../lib/texts/en.js";
import de from "../lib/texts/de.js";
import { missingPasswordRules } from "../lib/password.js";

const root = new URL("../", import.meta.url);
const fakes = {
  "next/cache": "export const revalidatePath = () => {};",
  "next/headers": "export const cookies = async () => ({ set() {} }); export const headers = async () => new Headers({ origin: 'https://preppilot.test' });",
  "next/navigation": "export const redirect = (address) => { throw new Error('goes to ' + address); };",
  "@/lib/check-password": "export const checkPassword = async () => ({ error: null }); export const isWrongPassword = () => false;",
  "@/lib/supabase/server": "export const createClient = async () => ({ auth: globalThis.fake.auth });",
  "@/lib/texts/request": "export const getRequestTexts = async () => globalThis.fake.texts;",
};
registerHooks({
  resolve(name, context, next) {
    if (fakes[name]) return { url: `data:text/javascript,${encodeURIComponent(fakes[name])}`, shortCircuit: true };
    if (name.startsWith("@/")) return next(new URL(`${name.slice(2)}.js`, root).href, context);
    return next(name, context);
  },
});
const { signIn, signUp, requestPasswordReset, updatePassword } = await import(new URL("app/[lang]/(public)/actions.js", root));
const { changePassword } = await import(new URL("app/[lang]/(app)/account/actions.js", root));

const EMAIL = "parent@example.test";
const GOOD = "invented-value1";
let calls;
let answer;
let logs;
console.error = (...parts) => logs.push(parts.join(" "));

beforeEach(() => {
  calls = [];
  logs = [];
  answer = { data: { user: null, session: null }, error: null };
  const called = (name) => async () => {
    calls.push(name);
    return answer;
  };
  globalThis.fake = {
    texts: en,
    auth: { signUp: called("signUp"), signInWithPassword: called("signIn"), resetPasswordForEmail: called("reset"), getUser: called("getUser"), updateUser: called("updateUser") },
  };
});

function form(values) {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}
const fails = (code, name = "AuthApiError") => {
  answer = { data: { user: null, session: null }, error: { code, name, message: `private ${EMAIL}` } };
};

test("a password needs 8 characters, a letter, a number and a special character", () => {
  const cases = {
    "": ["length", "letter", "number", "special"],
    "abc": ["length", "number", "special"],
    "abcdefgh": ["number", "special"],
    "12345678": ["letter", "special"],
    "abcdefg1": ["special"],
    "abcdefg!": ["number"],
    "1234567!": ["letter"],
    "ab1!": ["length"],
    "abc defg1": ["special"], // A space is not a special character.
    "abcdef1!": [],
    "größeä1?": [],
    "Pass_word1": [],
    // Regression: each emoji counted as two characters.
    "😀😀😀a1!": ["length"],
    "😀😀😀abc12": [],
  };
  for (const [password, missing] of Object.entries(cases)) assert.deepEqual(missingPasswordRules(password), missing, password);
});

test("sign-up says what is missing before asking Supabase, in both languages", async () => {
  for (const texts of [en, de]) {
    globalThis.fake.texts = texts;
    const { messages, passwordField } = texts;
    const said = async (email, password) => (await signUp({}, form({ email, password, firstName: "Anna" }))).error;
    assert.equal(await said("", GOOD), messages.enterEmail);
    for (const email of ["parent", "parent@example", "@example.test", "a b@example.test"]) assert.equal(await said(email, GOOD), messages.invalidEmail, email);
    assert.equal(await said(EMAIL, ""), messages.enterPassword);
    assert.equal(await said(EMAIL, "abcdefg1"), `${messages.passwordMissing} ${passwordField.rules.special}.`);
    assert.equal(await said(EMAIL, "abc"), `${messages.passwordMissing} ${passwordField.rules.length}, ${passwordField.rules.number}, ${passwordField.rules.special}.`);
    assert.equal(await said(EMAIL, `${GOOD}${"x".repeat(72)}`), messages.passwordTooLong);
  }
  assert.deepEqual(calls, []);
});

test("after an error, the names and the email stay in the form", async () => {
  const { email, firstName, password } = await signUp({}, form({ email: EMAIL, password: "abc", firstName: "Anna" }));
  assert.deepEqual([email, firstName, password], [EMAIL, "Anna", undefined]);
});

test("each problem at sign-up has its own message", async () => {
  const expected = {
    user_already_exists: "accountExists",
    email_exists: "accountExists",
    weak_password: "weakPassword",
    email_address_invalid: "emailNotReachable",
    email_address_not_authorized: "emailNotReachable",
    validation_failed: "invalidEmail",
    over_email_send_rate_limit: "tooManyEmails",
    over_request_rate_limit: "tooManyTries",
    signup_disabled: "signUpClosed",
    something_new: "signUpFailed",
  };
  for (const [code, name] of Object.entries(expected)) {
    fails(code);
    const { error } = await signUp({}, form({ email: EMAIL, password: GOOD }));
    assert.ok(en.messages[name] && de.messages[name], name);
    assert.equal(error, en.messages[name], code);
  }
  fails(undefined, "AuthRetryableFetchError");
  assert.equal((await signUp({}, form({ email: EMAIL, password: GOOD }))).error, en.messages.noConnection);
  // The log helps to find the cause of an unknown problem, without private data.
  assert.deepEqual(logs, ["Sign-up failed (code something_new)"]);
});

// Regression: with "Confirm email" on, Supabase reports no error for an email that
// already has an account. The parent was told to wait for an email that never came.
test("an existing account is recognized when emails must be confirmed", async () => {
  answer = { data: { user: { identities: [] }, session: null }, error: null };
  assert.equal((await signUp({}, form({ email: EMAIL, password: GOOD }))).error, en.messages.accountExists);
  answer = { data: { user: { identities: [{}] }, session: null }, error: null };
  assert.equal((await signUp({}, form({ email: EMAIL, password: GOOD }))).message, en.messages.confirmEmail);
});

test("sign-in explains problems, but never whether an email has an account", async () => {
  const said = async (email, password) => (await signIn({}, form({ email, password }))).error;
  assert.equal(await said("", "x"), en.messages.enterEmail);
  assert.equal(await said("parent", "x"), en.messages.invalidEmail);
  assert.equal(await said(EMAIL, ""), en.messages.enterPassword);
  assert.deepEqual(calls, []);
  // Accounts from before the new rule keep working: "x" is sent to Supabase.
  for (const [code, name] of [["invalid_credentials", "wrongLogin"], ["user_not_found", "wrongLogin"], ["email_not_confirmed", "emailNotConfirmed"], ["over_request_rate_limit", "tooManyTries"]]) {
    fails(code);
    assert.equal(await said(EMAIL, "x"), en.messages[name], code);
  }
  fails(undefined, "AuthRetryableFetchError");
  assert.equal(await said(EMAIL, "x"), en.messages.noConnection);
});

test("the password rule also counts for a reset link and on the account page", async () => {
  const missing = `${en.messages.passwordMissing} ${en.passwordField.rules.special}.`;
  assert.equal((await updatePassword({}, form({ password: "abcdefg1" }))).error, missing);
  assert.equal((await updatePassword({}, form({ password: "" }))).error, en.messages.enterPassword);
  assert.equal((await changePassword({}, form({ currentPassword: "old", newPassword: "abcdefg1" }))).error, missing);
  assert.equal((await changePassword({}, form({ currentPassword: "old", newPassword: "" }))).error, en.messages.enterNewPassword);
  assert.equal((await requestPasswordReset({}, form({ email: "parent" }))).error, en.messages.invalidEmail);
  assert.deepEqual(calls, []);
});

// Both forms use passwordChangeError(), so they can never explain a problem differently.
test("a refused new password is explained the same way after a reset link and on the account page", async () => {
  const auth = globalThis.fake.auth;
  auth.getUser = async () => ({ data: { user: { email: EMAIL } } });
  auth.getClaims = async () => ({ data: { claims: { amr: [{ method: "recovery", timestamp: Date.now() / 1000 }] } } });
  for (const [code, name] of [["same_password", "samePassword"], ["weak_password", "weakPassword"], ["something_new", "passwordChangeFailed"], [undefined, "passwordChangeFailed"]]) {
    fails(code);
    assert.ok(en.messages[name] && de.messages[name], name);
    assert.equal((await updatePassword({}, form({ password: GOOD }))).error, en.messages[name], `reset link: ${code}`);
    assert.equal((await changePassword({}, form({ currentPassword: "old", newPassword: GOOD }))).error, en.messages[name], `account page: ${code}`);
  }
  assert.deepEqual(calls, Array(8).fill("updateUser"));
  // Only unknown problems are logged, and only their code, never the email address.
  const [unknown, none] = ["something_new", "none"].map((code) => `Password change failed (code ${code})`);
  assert.deepEqual(logs, [unknown, unknown, none, none]);
});

// Regression: React empties the form, so a small typing mistake deleted the whole address.
test("forgot password keeps the email after a typing mistake", async () => {
  assert.equal((await requestPasswordReset({}, form({ email: "anna@example" }))).email, "anna@example");
  assert.match(readFileSync(new URL("app/[lang]/(public)/forgot-password/forgot-password-form.js", root), "utf8"), /defaultValue=\{state\.email\}/);
});

// The browser's own hints appear in the language of the browser, not of the app.
test("the forms leave the checks to PrepPilot and show the rule under every new password", () => {
  const read = (path) => readFileSync(new URL(path, root), "utf8");
  const pages = "app/[lang]/(public)/";
  for (const path of [`${pages}login/login-form.js`, `${pages}forgot-password/forgot-password-form.js`]) assert.match(read(path), /<form [^>]*noValidate/);
  for (const path of [`${pages}signup/signup-form.js`, `${pages}reset-password/reset-password-form.js`, "app/[lang]/(app)/account/password-form.js"]) {
    assert.match(read(path), /<form [^>]*noValidate/);
    assert.match(read(path), /<NewPasswordField/);
  }
});
