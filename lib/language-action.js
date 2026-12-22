"use server";

import { cookies } from "next/headers";
import { LANGUAGE_COOKIE, isLanguage } from "@/lib/language";

const ONE_YEAR = 60 * 60 * 24 * 365;

// Remembers the chosen language on this device. Set by the server, because some
// browsers delete cookies set by JavaScript after a week.
export async function saveLanguage(language) {
  if (!isLanguage(language)) return;
  (await cookies()).set(LANGUAGE_COOKIE, language, {
    path: "/",
    maxAge: ONE_YEAR,
    sameSite: "lax",
    httpOnly: true,
  });
}
