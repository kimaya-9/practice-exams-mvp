"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Circle } from "lucide-react";
import { PasswordField } from "@/components/password-field";
import { PASSWORD_RULES, missingPasswordRules } from "@/lib/password";
import { cn } from "@/lib/utils";

// A field for a new password. The list below shows while typing which parts of the
// rule are fulfilled. texts: the "passwordField" part of lib/texts.
export function NewPasswordField({ texts, ...props }) {
  const id = useId();
  const list = useRef(null);
  const [typed, setTyped] = useState("");
  const missing = missingPasswordRules(typed);

  // React empties the form after sending it, so the list has to start again.
  useEffect(() => {
    const form = list.current.closest("form");
    const clear = () => setTyped("");
    form.addEventListener("reset", clear);
    return () => form.removeEventListener("reset", clear);
  }, []);

  return (
    <div className="space-y-2">
      <PasswordField
        {...props}
        texts={texts}
        autoComplete="new-password"
        required
        aria-describedby={id}
        onChange={(event) => setTyped(event.target.value)}
      />
      <ul ref={list} id={id} className="grid gap-x-3 gap-y-1 text-xs sm:grid-cols-2">
        {PASSWORD_RULES.map((rule) => {
          const done = !missing.includes(rule);
          const Icon = done ? Check : Circle;
          return (
            <li key={rule} className={cn("flex items-center gap-1.5", done ? "font-medium text-ink" : "text-muted-foreground")}>
              <Icon aria-hidden="true" className={cn("size-3.5 shrink-0", done && "text-primary")} />
              {texts.rules[rule]}
              {done && <span className="sr-only">{texts.done}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
