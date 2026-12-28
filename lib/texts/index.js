import { lang } from "next/root-params";
import en from "./en";
import de from "./de";

const TEXTS = { en, de };
const EXAM_TEXTS = { English: en, German: de };

// The texts for the page being shown. For server components only; client
// components get the texts they need as props. Server actions: see request.js.
export async function getTexts() {
  return TEXTS[await lang()] ?? en;
}

// The texts in the language of an exam, e.g. "German", for its printed sheets.
export function textsIn(examLanguage) {
  return EXAM_TEXTS[examLanguage] ?? en;
}
