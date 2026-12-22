import { cookies, headers } from "next/headers";
import { LANGUAGE_COOKIE, pickLanguage } from "@/lib/language";
import en from "./en";
import de from "./de";

const TEXTS = { en, de };

// The texts for server actions, which cannot read the page's language.
// Chooses the same way as proxy.js, so page and message always match.
export async function getRequestTexts() {
  const stored = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  const preferred = (await headers()).get("accept-language");
  return TEXTS[pickLanguage(stored, preferred)];
}
