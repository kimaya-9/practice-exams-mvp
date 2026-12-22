"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, TextLink } from "@/components/auth-form";
import { PasswordField } from "@/components/password-field";
import { signIn } from "../actions";

export function LoginForm() {
  // "next" is the page the parent wanted before being sent to /login.
  const next = useSearchParams().get("next") ?? "/";
  const [state, formAction, pending] = useActionState(signIn, {});

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.email}
      />
      <PasswordField
        id="password"
        label="Password"
        autoComplete="current-password"
        required
      />
      {/* The error never says whether the email exists (so nobody can find out
          who has an account); the link just helps parents who are new. */}
      <FormMessage error={state.error}>
        No account yet? <TextLink href="/signup">Create one</TextLink>
      </FormMessage>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
