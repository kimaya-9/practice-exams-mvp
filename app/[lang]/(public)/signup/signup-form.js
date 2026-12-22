"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage } from "@/components/auth-form";
import { PasswordField } from "@/components/password-field";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { signUp } from "../actions";

export function SignupForm({ texts, passwordTexts }) {
  const [state, formAction, pending] = useActionState(signUp, {});

  return (
    <form action={formAction} className="space-y-4">
      <Field
        name="email"
        label={texts.email}
        type="email"
        autoComplete="email"
        required
        defaultValue={state.email}
      />
      <PasswordField
        name="password"
        label={texts.password}
        texts={passwordTexts}
        autoComplete="new-password"
        minLength={MIN_PASSWORD_LENGTH}
        required
      />
      <FormMessage error={state.error} message={state.message} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? texts.pending : texts.submit}
      </Button>
    </form>
  );
}
