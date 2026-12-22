"use client";

import { Suspense, createContext, useContext, useState } from "react";
import { ArrowRight } from "lucide-react";
import { LoginForm } from "@/app/[lang]/(public)/login/login-form";
import { SignupForm } from "@/app/[lang]/(public)/signup/signup-form";
import { TextLink } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CARD_ID = "start";

// Shares the selected form between the start button at the top and the card below.
const StartContext = createContext(null);

export function StartProvider({ children }) {
  const [form, setForm] = useState("login");
  return <StartContext.Provider value={{ form, setForm }}>{children}</StartContext.Provider>;
}

// Goes to the card with "Create account" selected.
export function StartButton({ children }) {
  const { setForm } = useContext(StartContext);

  function start() {
    setForm("signup");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const card = document.getElementById(CARD_ID);
    card.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    card.focus({ preventScroll: true });
  }

  return (
    <Button size="lg" className="group h-12 px-5 text-base" onClick={start}>
      {children}
      <ArrowRight
        aria-hidden="true"
        className="ml-1 transition-transform motion-safe:group-hover:translate-x-1"
      />
    </Button>
  );
}

// The same forms as on /login and /signup. Only the selected one is on the page.
export function StartCard({ start, login, signup, passwordField }) {
  const { form, setForm } = useContext(StartContext);
  const options = [
    ["login", login.title],
    ["signup", signup.title],
  ];

  return (
    <section
      id={CARD_ID}
      tabIndex={-1}
      aria-label={start.card.title}
      className="scroll-mt-24 space-y-5 rounded-2xl border bg-card p-6 shadow-lg outline-none"
    >
      <div role="group" aria-label={start.card.choice} className="grid grid-cols-2 gap-1 rounded-lg bg-start-soft p-1">
        {options.map(([name, label]) => (
          <button
            key={name}
            type="button"
            aria-pressed={form === name}
            onClick={() => setForm(name)}
            className={cn(
              "rounded-md px-2 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              form === name ? "bg-card text-ink shadow-sm" : "text-ink/80 hover:text-ink"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight text-ink">{start.card.title}</h2>
        <p className="text-sm text-muted-foreground">{start.card.description}</p>
      </div>
      {form === "login" ? (
        <>
          <Suspense fallback={<div className="h-56" />}>
            <LoginForm texts={login} passwordTexts={passwordField} />
          </Suspense>
          <p className="text-center text-sm">
            <TextLink href="/forgot-password">{login.forgotPassword}</TextLink>
          </p>
        </>
      ) : (
        <SignupForm texts={signup} passwordTexts={passwordField} />
      )}
    </section>
  );
}
