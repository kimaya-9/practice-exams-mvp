// Signs a parent out after 5 hours without use, because children may use the
// same computer. A cookie holds the time of the last use; proxy.js checks it.
// Spec: openspec/specs/user-auth/spec.md

export const IDLE_HOURS = 5;
export const LAST_USE_COOKIE = "last-use";

const MINUTE = 60 * 1000;
const IDLE_TIME = IDLE_HOURS * 60 * MINUTE;

// value: the stored time in milliseconds. Returns
// "idle" (sign out), "renew" (store the time again) or "keep" (still fresh).
export function checkLastUse(value, now = Date.now()) {
  // Missing or unreadable: the 5 hours start now.
  if (!/^\d+$/.test(value ?? "")) return "renew";
  const unused = now - Number(value);
  if (unused > IDLE_TIME) return "idle";
  return unused >= 0 && unused < MINUTE ? "keep" : "renew";
}

// Supabase stores the login in "sb-<project>-auth-token", split into ".0", ".1"
// if long. supabaseUrl: "https://<project>.supabase.co".
export function hasLoginCookie(cookies, supabaseUrl) {
  const loginName = `sb-${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`;
  return cookies.some(({ name, value }) => name.replace(/\.\d+$/, "") === loginName && Boolean(value));
}

// secure: true on https. Scripts in the page cannot read the cookie (httpOnly).
export function lastUseCookie(secure, now = Date.now()) {
  return {
    name: LAST_USE_COOKIE,
    value: String(now),
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    // As long as the login cookies of Supabase.
    maxAge: 400 * 24 * 60 * 60,
  };
}

// An open page asks here (components/idle-watch.js); proxy.js answers.
export const LAST_USE_ADDRESS = "/api/last-use";

// Events on the window. The page of an exam says that the parent is typing, and
// is told right before it is replaced by the sign-in page.
export const USE_EVENT = "preppilot:use";
export const SIGNED_OUT_EVENT = "preppilot:signed-out";

// since: when the page was opened or used.
export function isOpenTooLong(since, now = Date.now()) {
  return now - since > IDLE_TIME;
}

// state: the answer of proxy.js. Returns the new address, or null to stay.
export function whereToGo(state, currentAddress) {
  if (state !== "idle" && state !== "signedOut") return null;
  const params = new URLSearchParams({ next: currentAddress });
  // The sign-in page explains only the automatic sign-out.
  if (state === "idle") params.set("reason", "idle");
  return `/login?${params}`;
}
