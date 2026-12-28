"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormMessage, TextLink } from "@/components/auth-form";
import { NewPasswordField } from "@/components/new-password-field";
import { updatePassword } from "../actions";

export function ResetPasswordForm({ texts, passwordTexts }) {
  const [state, formAction, pending] = useActionState(updatePassword, {});

  return (
    <form action={formAction} noValidate className="space-y-4">
      <NewPasswordField name="password" label={texts.password} texts={passwordTexts} />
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
