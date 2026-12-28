"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, TextLink } from "@/components/auth-form";
import { PasswordField } from "@/components/password-field";
import { signInNotice } from "@/lib/sign-in-notice";
import { signIn } from "../actions";

export function LoginForm({ texts, passwordTexts }) {
  // "next" is the page the parent wanted before being sent to /login.
  const params = useSearchParams();
  const next = params.get("next") ?? "/";
  const notice = signInNotice(params.get("reason"), texts);
  const [state, formAction, pending] = useActionState(signIn, {});

  return (
    <form action={formAction} noValidate className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {!state.error && <FormMessage message={notice} />}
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
        autoComplete="current-password"
        required
      />
      {/* The error never says whether the email exists (so nobody can find out
          who has an account); the link just helps parents who are new. */}
      <FormMessage error={state.error}>
        {texts.noAccount} <TextLink href="/signup">{texts.createOne}</TextLink>
      </FormMessage>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? texts.pending : texts.submit}
      </Button>
    </form>
  );
}
