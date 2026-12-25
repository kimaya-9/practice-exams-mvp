"use client";

import { useEffect } from "react";
import { LAST_USE_ADDRESS, isOpenTooLong, whereToGo } from "@/lib/last-use";

const MINUTE = 60 * 1000;

// Hides pages that were left open: after 5 hours it asks the server whether the
// parent used PrepPilot elsewhere, e.g. in another tab. If not, it opens the
// sign-in page. Shows nothing itself. Spec: openspec/specs/user-auth/spec.md
export function IdleWatch() {
  useEffect(() => {
    let path = window.location.pathname;
    let since = Date.now();

    async function ask() {
      try {
        const response = await fetch(LAST_USE_ADDRESS, { cache: "no-store" });
        const { state } = await response.json();
        const address = whereToGo(state, window.location.pathname + window.location.search);
        // Replaces the page, so the Back button does not lead to it.
        if (address) window.location.replace(address);
      } catch {
        // No connection, e.g. right after waking up: the next check tries again.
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

    // The browser can bring back an old page with the Back button.
    function checkRestored(event) {
      if (event.persisted) ask();
    }

    const timer = setInterval(check, MINUTE);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    window.addEventListener("pageshow", checkRestored);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("online", check);
      window.removeEventListener("pageshow", checkRestored);
    };
  }, []);

  return null;
}
