// Tests for pages left open (components/idle-watch.js), with a pretend browser.
// Run with: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const root = new URL("../", import.meta.url);
const fakeReact = "data:text/javascript,export const useEffect = (run) => { globalThis.stopWatch = run(); };";
registerHooks({
  resolve(name, context, next) {
    if (name === "react") return { url: fakeReact, shortCircuit: true };
    if (name.startsWith("@/")) return next(new URL(`${name.slice(2)}.js`, root).href, context);
    return next(name, context);
  },
});
const { IdleWatch } = await import("../components/idle-watch.js");
const { SIGNED_OUT_EVENT, USE_EVENT } = await import("../lib/last-use.js");

const HOUR = 60 * 60 * 1000;

function openPage(t, answer) {
  t.mock.timers.enable({ apis: ["Date", "setInterval"], now: Date.UTC(2027, 0, 4, 18) });
  const page = { asked: 0, told: 0, goesTo: null, answer };
  const location = { pathname: "/exams/1", search: "", replace: (address) => (page.goesTo = address) };
  globalThis.window = Object.assign(new EventTarget(), { location });
  globalThis.document = Object.assign(new EventTarget(), { visibilityState: "visible" });
  t.mock.method(globalThis, "fetch", async (_address, options) => {
    if (options.method === "POST") {
      page.told += 1;
      return Response.json({ state: page.answer });
    }
    page.asked += 1;
    if (page.answer === "offline") throw new TypeError("fetch failed");
    return Response.json({ state: page.answer });
  });
  IdleWatch();
  t.after(() => globalThis.stopWatch());
  page.location = location;
  // setTime changes only the clock, like a laptop that sleeps.
  page.sleep = (hours) => t.mock.timers.setTime(Date.now() + hours * HOUR);
  page.event = async (target, event) => {
    target.dispatchEvent(event);
    await new Promise((done) => setImmediate(done));
  };
  page.wake = () => page.event(globalThis.document, new Event("visibilitychange"));
  return page;
}

test("an exam left open for 6 hours changes to the sign-in page", async (t) => {
  const page = openPage(t, "idle");
  page.sleep(6);
  await page.wake();
  assert.equal(page.goesTo, "/login?next=%2Fexams%2F1&reason=idle");
});

test("it also changes without a click while the screen stays on", async (t) => {
  const page = openPage(t, "idle");
  t.mock.timers.tick(5 * HOUR + 2 * 60 * 1000);
  await new Promise((done) => setImmediate(done));
  assert.equal(page.goesTo, "/login?next=%2Fexams%2F1&reason=idle");
});

test("nothing is asked during a short break", async (t) => {
  const page = openPage(t, "idle");
  page.sleep(4);
  await page.wake();
  assert.deepEqual([page.asked, page.goesTo], [0, null]);
});

test("the page stays if the parent used another tab", async (t) => {
  const page = openPage(t, "signedIn");
  page.sleep(6);
  await page.wake();
  assert.deepEqual([page.asked, page.goesTo], [1, null]);
});

test("without a connection after waking up, it tries again", async (t) => {
  const page = openPage(t, "offline");
  page.sleep(6);
  await page.wake();
  assert.equal(page.goesTo, null);
  page.answer = "idle";
  await page.event(globalThis.window, new Event("online"));
  assert.match(page.goesTo, /reason=idle/);
});

test("a page that the Back button brings back is checked at once", async (t) => {
  const page = openPage(t, "signedOut");
  await page.event(globalThis.window, Object.assign(new Event("pageshow"), { persisted: true }));
  assert.equal(page.goesTo, "/login?next=%2Fexams%2F1");
});

test("typing starts the 5 hours again and tells the server now and then", async (t) => {
  const page = openPage(t, "idle");
  const type = () => page.event(globalThis.window, new Event(USE_EVENT));
  page.sleep(4.9);
  await type();
  await type();
  assert.equal(page.told, 1);
  page.sleep(0.3);
  await page.wake();
  assert.deepEqual([page.asked, page.goesTo], [0, null]);
  await type();
  assert.equal(page.told, 2);
  // Even if the login has ended, typing does not close the page.
  assert.equal(page.goesTo, null);
});

// Regression: after 5 hours in another tab, typing here was never counted again,
// so the parent could be signed out in the middle of editing.
test("typing counts again after the parent used another tab for hours", async (t) => {
  const page = openPage(t, "signedIn");
  const type = () => page.event(globalThis.window, new Event(USE_EVENT));
  page.sleep(6);
  await type();
  assert.deepEqual([page.asked, page.told, page.goesTo], [1, 1, null]);
  // The 5 hours started again, so nothing is asked for every letter.
  await type();
  page.sleep(4);
  await page.wake();
  assert.deepEqual([page.asked, page.goesTo], [1, null]);
});

test("fast typing asks only once, and an ended login is not renewed", async (t) => {
  const page = openPage(t, "idle");
  page.sleep(6);
  globalThis.window.dispatchEvent(new Event(USE_EVENT));
  await page.event(globalThis.window, new Event(USE_EVENT));
  assert.deepEqual([page.asked, page.told], [1, 0]);
  assert.match(page.goesTo, /reason=idle/);
});

test("before it leaves, it tells the page, so the browser does not ask", async (t) => {
  const page = openPage(t, "idle");
  let goesToWhenTold = "not told";
  globalThis.window.addEventListener(SIGNED_OUT_EVENT, () => (goesToWhenTold = page.goesTo));
  page.sleep(6);
  await page.wake();
  assert.equal(goesToWhenTold, null);
  assert.match(page.goesTo, /reason=idle/);
});
