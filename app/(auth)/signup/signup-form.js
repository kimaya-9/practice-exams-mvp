"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage } from "@/components/auth-form";
import { signUp } from "../actions";

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signUp, {});

  return (
    <form action={formAction} className="space-y-4">
      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.email}
      />
      <Field
        id="password"
        label="Password (at least 8 characters)"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <FormMessage error={state.error} message={state.message} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
