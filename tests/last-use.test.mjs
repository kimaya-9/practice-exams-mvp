// Tests for the rule "signed out after 5 hours without use". Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkLastUse, hasLoginCookie, isOpenTooLong, whereToGo } from "../lib/last-use.js";
import { signInNotice } from "../lib/sign-in-notice.js";
import en from "../lib/texts/en.js";
import de from "../lib/texts/de.js";

const NOW = Date.UTC(2027, 0, 4, 18);
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const after = (ms) => checkLastUse(String(NOW - ms), NOW);

test("more than 5 hours without use signs out", () => {
  assert.equal(after(4 * HOUR), "renew");
  assert.equal(after(5 * HOUR), "renew");
  assert.equal(after(5 * HOUR + 1), "idle");
  assert.equal(after(6 * HOUR), "idle");
  assert.equal(after(30 * 24 * HOUR), "idle");
});

test("the time is renewed at most once a minute", () => {
  assert.equal(after(0), "keep");
  assert.equal(after(MINUTE - 1), "keep");
  assert.equal(after(MINUTE), "renew");
});

test("a missing, unreadable or future time starts the 5 hours now", () => {
  for (const value of [undefined, "", "abc", "-5", "1e3", "12.5"]) {
    assert.equal(checkLastUse(value, NOW), "renew", String(value));
  }
  assert.equal(after(-HOUR), "renew");
});

test("only the cookies of a real login count as a login", () => {
  const url = "https://abc.supabase.co";
  const isLogin = (name, value = "x") => hasLoginCookie([{ name: "lang", value: "de" }, { name, value }], url);
  assert.equal(isLogin("sb-abc-auth-token"), true);
  assert.equal(isLogin("sb-abc-auth-token.0"), true);
  assert.equal(isLogin("sb-abc-auth-token", ""), false);
  assert.equal(isLogin("sb-abc-auth-token-code-verifier"), false);
  // Regression test: another project on the same computer (localhost).
  assert.equal(isLogin("sb-other-auth-token"), false);
  assert.equal(hasLoginCookie([], url), false);
});

test("a page left open asks only after 5 hours, then goes to the right place", () => {
  assert.equal(isOpenTooLong(NOW - 4 * HOUR, NOW), false);
  assert.equal(isOpenTooLong(NOW - 5 * HOUR - 1, NOW), true);
  assert.equal(whereToGo("signedIn", "/exams/1"), null);
  assert.equal(whereToGo("idle", "/exams/1?a=b"), "/login?next=%2Fexams%2F1%3Fa%3Db&reason=idle");
  assert.equal(whereToGo("signedOut", "/exams/1"), "/login?next=%2Fexams%2F1");
  assert.equal(whereToGo(undefined, "/exams/1"), null);
});

test("the sign-in page explains the automatic sign-out, in both languages", () => {
  assert.equal(en.login.idle, "You were signed out after a long break. Please sign in again.");
  assert.equal(de.login.idle, "Sie wurden nach einer längeren Pause abgemeldet. Bitte melden Sie sich wieder an.");
  const form = readFileSync(new URL("../app/[lang]/(public)/login/login-form.js", import.meta.url), "utf8");
  // Only fixed words count: no text from the address may appear on the page.
  assert.match(form, /signInNotice\(params\.get\("reason"\), texts\)/);
  assert.equal(signInNotice("idle", en.login), en.login.idle);
  assert.equal(signInNotice("Call this number", en.login), null);
  const layout = readFileSync(new URL("../app/[lang]/(app)/layout.js", import.meta.url), "utf8");
  assert.match(layout, /<IdleWatch \/>/);
});
