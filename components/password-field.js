"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { RequiredMark, inputClassName } from "@/components/auth-form";

// A password input with an eye button, so parents can check what they typed.
// Hidden by default; the eye only changes what is shown, not what is sent.
// texts: { show, hide }, the names of the eye button.
export function PasswordField({ label, name, texts, className, ...inputProps }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const eyeLabel = visible ? texts.hide : texts.show;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        {inputProps.required && <RequiredMark />}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          // Edge would show its own eye next to this one.
          className={cn(inputClassName, "pr-10 [&::-ms-reveal]:hidden", className)}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={eyeLabel}
          aria-pressed={visible}
          aria-controls={id}
          title={eyeLabel}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
