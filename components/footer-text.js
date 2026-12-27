"use client";

import { usePathname } from "next/navigation";
import { isExamPage } from "@/lib/exam-view";
import { withoutLanguage } from "@/lib/language";

// The page of an exam has its own reminder, so its footer shows only the name.
// Both texts need an element around them: a browser that translates the page
// replaces bare text, and React would crash when it wants to remove it.
export function FooterText({ text }) {
  return isExamPage(withoutLanguage(usePathname())) ? <ShortFooterText /> : <span>{text}</span>;
}

export function ShortFooterText() {
  return <span translate="no">PrepPilot</span>;
}
