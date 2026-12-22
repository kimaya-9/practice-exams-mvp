// Tests for the parent's name, the greeting and the reset link. Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanName, isDemoAccount, isNameTooLong, partOfDay, readName, toUserData } from "../lib/profile.js";
import { openedResetLink } from "../lib/reset-link.js";

test("the greeting changes at 5:00, 12:00 and 18:00", () => {
  const cases = { 0: "evening", 4: "evening", 5: "morning", 11: "morning", 12: "afternoon", 17: "afternoon", 18: "evening", 23: "evening" };
  for (const [hour, expected] of Object.entries(cases)) assert.equal(partOfDay(Number(hour)), expected, hour);
});

test("names are cleaned, and only text counts as a name", () => {
  assert.equal(cleanName("  Anna \n  Maria "), "Anna Maria");
  for (const value of [undefined, null, 5, {}, ["Anna"]]) assert.equal(cleanName(value), "");
});

test("names may have up to 50 characters", () => {
  assert.equal(isNameTooLong("ä".repeat(50)), false);
  assert.equal(isNameTooLong("ä".repeat(51)), true);
});

test("an account without a name gives empty names", () => {
  for (const user of [null, {}, { user_metadata: {} }, { user_metadata: { first_name: null } }]) {
    assert.deepEqual(readName(user), { firstName: "", lastName: "" });
  }
});

test("a saved name can be read again, and an empty one is removed", () => {
  const data = toUserData({ firstName: "Anna", lastName: "" });
  assert.deepEqual(data, { first_name: "Anna", last_name: null });
  assert.deepEqual(readName({ user_metadata: data }), { firstName: "Anna", lastName: "" });
});

test("only the demo parent is the demo account", () => {
  assert.equal(isDemoAccount({ email: "Demo@example.com" }), true);
  assert.equal(isDemoAccount({ email: "anna@example.com" }), false);
  assert.equal(isDemoAccount(null), false);
});

// Regression: being signed in was enough to set a new password on /reset-password.
test("only a fresh login through an email link may reset the password", () => {
  const now = Date.UTC(2026, 0, 1, 12);
  const login = (method, minutesAgo) => ({ sub: "parent-1", amr: [{ method, timestamp: now / 1000 - minutesAgo * 60 }] });
  assert.equal(openedResetLink(login("otp", 1), now), true);
  assert.equal(openedResetLink(login("recovery", 14), now), true);
  assert.equal(openedResetLink(login("otp", 16), now), false, "link opened too long ago");
  assert.equal(openedResetLink(login("password", 0), now), false, "normal sign-in");
  assert.equal(openedResetLink(login("otp", -30), now), false, "time in the future");
});

// Regression: a cookie with the parent's own ID used to be enough.
test("values that do not come from Supabase's login token never allow a reset", () => {
  for (const claims of [null, undefined, "parent-1", { sub: "parent-1" }, { amr: "otp" }, { amr: ["otp"] }, { amr: [] }]) {
    assert.equal(openedResetLink(claims), false, JSON.stringify(claims));
  }
});
