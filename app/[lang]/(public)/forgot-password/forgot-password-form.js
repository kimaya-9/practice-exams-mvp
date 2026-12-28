"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormMessage } from "@/components/auth-form";
import { requestPasswordReset } from "../actions";

export function ForgotPasswordForm({ texts }) {
  const [state, formAction, pending] = useActionState(requestPasswordReset, {});

  return (
    <form action={formAction} noValidate className="space-y-4">
      <Field name="email" label={texts.email} type="email" autoComplete="email" required defaultValue={state.email} />
      <FormMessage error={state.error} message={state.message} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? texts.pending : texts.submit}
      </Button>
    </form>
  );
}
