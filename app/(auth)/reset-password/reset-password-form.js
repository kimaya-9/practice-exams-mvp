"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormMessage, TextLink } from "@/components/auth-form";
import { PasswordField } from "@/components/password-field";
import { updatePassword } from "../actions";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePassword, {});

  return (
    <form action={formAction} className="space-y-4">
      <PasswordField
        id="password"
        label="New password (at least 8 characters)"
        autoComplete="new-password"
        minLength={8}
        required
      />
      <FormMessage error={state.error} />
      {state.expired && (
        <p className="text-sm">
          <TextLink href="/forgot-password">Request a new reset link</TextLink>
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
