"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/auth-form";
import { NameFields } from "@/components/name-fields";
import { Button } from "@/components/ui/button";
import { changeName } from "./actions";

export function NameForm({ texts, name }) {
  const [state, formAction, pending] = useActionState(changeName, name);

  return (
    <form action={formAction} className="space-y-4">
      <NameFields texts={texts} firstName={state.firstName} lastName={state.lastName} />
      <FormMessage error={state.error} message={state.message} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? texts.pending : texts.saveName}
      </Button>
    </form>
  );
}
