// The app's languages and how one is chosen.
// Spec: openspec/specs/app-language/spec.md

export const LANGUAGES = ["en", "de"];
export const LANGUAGE_COOKIE = "lang";

export function isLanguage(value) {
  return LANGUAGES.includes(value);
}

// 1. The parent's stored choice, if it is a language we have.
// 2. German if the browser prefers German ("Accept-Language" header).
// 3. English for everyone else.
export function pickLanguage(storedChoice, acceptLanguage) {
  if (isLanguage(storedChoice)) return storedChoice;
  return /^de(-|$)/i.test(preferredLanguage(acceptLanguage)) ? "de" : "en";
}

// "en;q=0.5, de-DE;q=0.9" -> "de-DE". No q means 1, and q=0 means "not wanted".
function preferredLanguage(acceptLanguage) {
  let best = { tag: "", weight: 0 };
  for (const entry of (acceptLanguage ?? "").split(",")) {
    const [tag, ...options] = entry.split(";").map((part) => part.trim());
    const q = options.find((option) => option.startsWith("q="));
    const weight = q ? Number(q.slice(2)) : 1;
    if (weight > best.weight) best = { tag, weight };
  }
  return best.tag;
}

// "/de/login" -> "/login". Inside the app every page lives under its language,
// but the browser only ever shows the address without it.
export function withoutLanguage(pathname) {
  const [, first, ...rest] = pathname.split("/");
  return isLanguage(first) ? `/${rest.join("/")}` : pathname;
}

// What a click on the language switch does. The choice is always saved, even if
// that language is already shown: until then it was only the browser's language.
// The address stays the same, so only a reload shows the other language.
export async function chooseLanguage(language, current, { save, reload }) {
  await save(language);
  if (language !== current) reload();
}
