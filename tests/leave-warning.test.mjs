// Tests for leaving the editor and for actions without an answer. Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";

const root = new URL("../", import.meta.url);
const fakeReact = "data:text/javascript,export const useEffect = (run) => { globalThis.stopWarning = run(); };";
registerHooks({
  resolve(name, context, next) {
    if (name === "react") return { url: fakeReact, shortCircuit: true };
    if (name.startsWith("@/")) return next(new URL(`${name.slice(2)}.js`, root).href, context);
    return next(name, context);
  },
});
const { useLeaveWarning: startLeaveWarning } = await import("../components/leave-warning.js");
const { whyActionFailed } = await import("../lib/failed-action.js");

function openEditor({ changed = true, stays = true, navigation = new EventTarget() } = {}) {
  const page = { asked: 0 };
  const confirm = () => {
    page.asked += 1;
    return !stays;
  };
  globalThis.window = Object.assign(new EventTarget(), { confirm, navigation });
  startLeaveWarning(changed, "Leave?");
  // Returns whether the browser really goes there.
  page.go = (navigationType, { sameDocument = true, cancelable = true } = {}) =>
    navigation.dispatchEvent(Object.assign(new Event("navigate", { cancelable }), { navigationType, destination: { sameDocument } }));
  return page;
}

// Regression: the Back button left the page without a question.
test("the Back button asks while there are unsaved changes", () => {
  const staying = openEditor();
  assert.deepEqual([staying.go("traverse"), staying.asked], [false, 1]);
  const leaving = openEditor({ stays: false });
  assert.deepEqual([leaving.go("traverse"), leaving.asked], [true, 1]);
});

test("nobody is asked twice or without a reason", () => {
  const unchanged = openEditor({ changed: false });
  assert.deepEqual([unchanged.go("traverse"), unchanged.asked], [true, 0]);
  const page = openEditor();
  page.go("push"); // A link: the click has asked already.
  page.go("replace"); // The automatic sign-out.
  page.go("traverse", { sameDocument: false }); // Out of the app: "beforeunload" asks.
  page.go("traverse", { cancelable: false });
  globalThis.stopWarning(); // Saved or cancelled.
  page.go("traverse");
  assert.equal(page.asked, 0);
});

test("older browsers without this event still open the editor", () => {
  globalThis.window = Object.assign(new EventTarget(), { confirm: () => true });
  startLeaveWarning(true, "Leave?");
  globalThis.stopWarning();
});

// Regression: a signed-out parent was told to try again, which could never work.
test("deleting without an answer finds out whether the login is over", async (t) => {
  let state = "signedOut";
  t.mock.method(globalThis, "fetch", async () => {
    if (state === "offline") throw new TypeError("fetch failed");
    return Response.json({ state });
  });
  for (const [now, error] of [["signedOut", "signedOut"], ["idle", "signedOut"], ["signedIn", "tryAgain"], ["offline", "tryAgain"]]) {
    state = now;
    assert.equal(await whyActionFailed(), error, now);
  }
  assert.match(readFileSync(new URL("components/delete-exam.js", root), "utf8"), /catch \{\s+return \{ error: await whyActionFailed\(\) \}/);
});
