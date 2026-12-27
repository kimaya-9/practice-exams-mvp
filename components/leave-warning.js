"use client";

import { useEffect } from "react";
import { SIGNED_OUT_EVENT } from "@/lib/last-use";

// Asks before the parent leaves with unsaved changes. The browser asks by itself
// when the tab closes or reloads; links inside the app and the Back button need
// their own question.
export function useLeaveWarning(active, question) {
  useEffect(() => {
    if (!active) return;

    function beforeUnload(event) {
      event.preventDefault();
    }
    function click(event) {
      const link = event.target.closest?.("a[href]");
      const newTab = event.ctrlKey || event.metaKey || event.shiftKey;
      if (!link || link.target === "_blank" || newTab || window.confirm(question)) return;
      event.preventDefault();
      event.stopPropagation();
    }
    // "traverse" is Back or Forward. If it leads out of the app, beforeUnload asks.
    function navigate(event) {
      const insideApp = event.navigationType === "traverse" && event.destination.sameDocument;
      if (insideApp && event.cancelable && !window.confirm(question)) event.preventDefault();
    }
    // The automatic sign-out must not wait for an answer.
    function stop() {
      window.removeEventListener("beforeunload", beforeUnload);
    }

    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("click", click, true);
    window.addEventListener(SIGNED_OUT_EVENT, stop);
    // Older browsers do not have it. There, the text stays in the page for a while.
    window.navigation?.addEventListener("navigate", navigate);
    return () => {
      stop();
      window.removeEventListener("click", click, true);
      window.removeEventListener(SIGNED_OUT_EVENT, stop);
      window.navigation?.removeEventListener("navigate", navigate);
    };
  }, [active, question]);
}
