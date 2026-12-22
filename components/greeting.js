"use client";

import { useSyncExternalStore } from "react";
import { partOfDay } from "@/lib/profile";

const neverChanges = () => () => {};

// "Good evening, Anna!" by the clock of the parent's device. The server does not
// know that time, so it leaves an empty line of the same height.
export function Greeting({ texts, firstName }) {
  const part = useSyncExternalStore(neverChanges, () => partOfDay(new Date().getHours()), () => null);

  return (
    <h1 className="text-3xl font-bold tracking-tight wrap-anywhere text-ink sm:text-4xl">
      {part ? `${texts[part]}${firstName ? `, ${firstName}` : ""}!` : "\u00a0"}
    </h1>
  );
}
