"use client";

import { useEffect } from "react";
import { LAST_USE_ADDRESS, SIGNED_OUT_EVENT, USE_EVENT, isOpenTooLong, whereToGo } from "@/lib/last-use";

const MINUTE = 60 * 1000;
const TELL_EVERY = 5 * MINUTE;

// Hides pages that were left open: after 5 hours it asks the server whether the
// parent used PrepPilot elsewhere, e.g. in another tab. If not, it opens the
// sign-in page. Typing counts as use, like opening a page. Shows nothing itself. Spec: openspec/specs/user-auth/spec.md
export function IdleWatch() {
  useEffect(() => {
    let path = window.location.pathname;
    let since = Date.now();
    let told = 0;
    let asking = false;

    // Returns true if the parent is still signed in.
    async function ask() {
      try {
        const response = await fetch(LAST_USE_ADDRESS, { cache: "no-store" });
        const { state } = await response.json();
        const address = whereToGo(state, window.location.pathname + window.location.search);
        // Replaces the page, so the Back button does not lead to it.
        if (address) {
          window.dispatchEvent(new Event(SIGNED_OUT_EVENT));
          window.location.replace(address);
        }
        return state === "signedIn";
      } catch {
        // No connection, e.g. right after waking up: the next check tries again.
        return false;
      }
    }

    function check() {
      if (window.location.pathname !== path) {
        path = window.location.pathname;
        since = Date.now();
      } else if (document.visibilityState === "visible" && isOpenTooLong(since)) {
        ask();
      }
    }

    // The parent is typing. The server is told only now and then.
    async function use() {
      if (isOpenTooLong(since)) {
        // Counts only if the parent used another tab meanwhile. One question is
        // enough while the parent types on.
        if (asking) return;
        asking = true;
        const signedIn = await ask();
        asking = false;
        if (!signedIn) return;
      }
      const now = Date.now();
      since = now;
      if (now - told < TELL_EVERY) return;
      told = now;
      fetch(LAST_USE_ADDRESS, { method: "POST" }).catch(() => {
        told = 0;
      });
    }

    // The browser can bring back an old page with the Back button.
    function checkRestored(event) {
      if (event.persisted) ask();
    }

    const timer = setInterval(check, MINUTE);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    window.addEventListener("pageshow", checkRestored);
    window.addEventListener(USE_EVENT, use);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("online", check);
      window.removeEventListener("pageshow", checkRestored);
      window.removeEventListener(USE_EVENT, use);
    };
  }, []);

  return null;
}
