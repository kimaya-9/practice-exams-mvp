"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormMessage, TextLink } from "@/components/auth-form";
import { PasswordField } from "@/components/password-field";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { updatePassword } from "../actions";

export function ResetPasswordForm({ texts, passwordTexts }) {
  const [state, formAction, pending] = useActionState(updatePassword, {});

  return (
    <form action={formAction} className="space-y-4">
      <PasswordField
        name="password"
        label={texts.password}
        texts={passwordTexts}
        autoComplete="new-password"
        minLength={MIN_PASSWORD_LENGTH}
        required
      />
      <FormMessage error={state.error} />
      {state.expired && (
        <p className="text-sm">
          <TextLink href="/forgot-password">{texts.requestNewLink}</TextLink>
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? texts.pending : texts.submit}
      </Button>
    </form>
  );
}
