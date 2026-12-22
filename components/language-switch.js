"use client";

import { useTransition } from "react";
import { saveLanguage } from "@/lib/language-action";
import { cn } from "@/lib/utils";

// Each language is named in its own language, so everyone finds theirs.
const OPTIONS = [
  { language: "en", short: "EN", name: "English" },
  { language: "de", short: "DE", name: "Deutsch" },
];

export function LanguageSwitch({ current, label }) {
  const [pending, startTransition] = useTransition();

  function choose(language) {
    if (language === current) return;
    startTransition(async () => {
      await saveLanguage(language);
      // The address stays the same, so only a reload shows the other language.
      window.location.reload();
    });
  }

  return (
    <div role="group" aria-label={label} className="flex rounded-md border p-0.5">
      {OPTIONS.map(({ language, short, name }) => (
        <button
          key={language}
          type="button"
          lang={language}
          aria-label={name}
          aria-pressed={language === current}
          title={name}
          disabled={pending}
          onClick={() => choose(language)}
          className={cn(
            "rounded px-2 py-1 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            language === current
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          )}
        >
          {short}
        </button>
      ))}
    </div>
  );
}
