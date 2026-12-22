"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/auth-form";
import { PasswordField } from "@/components/password-field";
import { Button } from "@/components/ui/button";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { changePassword } from "./actions";

export function PasswordForm({ texts, passwordTexts, email }) {
  const [state, formAction, pending] = useActionState(changePassword, {});

  return (
    <form action={formAction} className="space-y-4">
      {/* Tells password managers which account the new password belongs to. */}
      <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
      <PasswordField
        name="currentPassword"
        label={texts.currentPassword}
        texts={passwordTexts}
        autoComplete="current-password"
        required
      />
      <PasswordField
        name="newPassword"
        label={texts.newPassword}
        texts={passwordTexts}
        autoComplete="new-password"
        minLength={MIN_PASSWORD_LENGTH}
        required
      />
      <FormMessage error={state.error} message={state.message} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? texts.pending : texts.savePassword}
      </Button>
    </form>
  );
}
