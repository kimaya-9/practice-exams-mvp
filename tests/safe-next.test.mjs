// Regression test for the open-redirect bug Copilot found in PR #6.
// Run with: node --test
// (Uses Node's built-in test runner until Jest arrives in build plan Phase 7.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "../lib/safe-next.js";

test("keeps our own pages", () => {
  assert.equal(safeNext("/"), "/");
  assert.equal(safeNext("/account"), "/account");
  assert.equal(safeNext("/exams/new?step=2#top"), "/exams/new?step=2#top");
  assert.equal(safeNext("/exams/../account"), "/account");
});

test("sends anything else to the start page", () => {
  const attacks = [
    undefined,
    null,
    "",
    "account",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "\\/evil.example",
    "/\t/evil.example", // what "/%09/evil.example" decodes to (the bug)
    "/\n/evil.example",
    "/\r/evil.example",
    "/\u0000/evil.example",
    " //evil.example",
    // Dot segments that collapse into "//evil.example" (Copilot re-review)
    "/a/..//evil.example",
    "/./..//evil.example",
    "/a/%2e%2e//evil.example",
    "/a/%2E%2E//evil.example",
    "/a/.%2e//evil.example",
  ];
  for (const value of attacks) {
    assert.equal(safeNext(value), "/", `should refuse ${JSON.stringify(value)}`);
  }
});
