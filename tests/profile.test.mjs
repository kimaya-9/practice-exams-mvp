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
test("a signed-in parent without a reset link cannot reset the password", () => {
  const user = { id: "parent-1" };
  assert.equal(openedResetLink(user, undefined), false);
  assert.equal(openedResetLink(user, ""), false);
  assert.equal(openedResetLink(user, "parent-2"), false);
  assert.equal(openedResetLink(null, undefined), false);
  assert.equal(openedResetLink(user, "parent-1"), true);
});
