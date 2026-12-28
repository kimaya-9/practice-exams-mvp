"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { FormMessage, TextLink } from "@/components/auth-form";
import { PasswordField } from "@/components/password-field";
import { Button } from "@/components/ui/button";
import { requestDeletion } from "@/lib/request-deletion";

// Asks for the password first: children may use the same computer, and nothing can
// bring the account back. texts: the "account" part of lib/texts.
export function DeleteAccount({ texts, passwordTexts, email, signInText }) {
  const { deleting: own } = texts;
  const [problem, setProblem] = useState(null); // A word in own.errors, or null.
  const [deleting, setDeleting] = useState(false);
  const [round, setRound] = useState(0);
  const dialog = useRef(null);

  // Next.js keeps earlier pages hidden. A question left open there would block
  // the next page.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element.close();
  }, []);

  // The password and the message of an earlier try must not stay in the page.
  function clear() {
    setProblem(null);
    setRound((number) => number + 1);
  }

  async function deleteNow(event) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    setProblem(null);
    setDeleting(true);
    const { error } = await requestDeletion(password);
    if (error) {
      setProblem(error);
      setDeleting(false);
      return;
    }
    // Loads everything anew, so no exam stays in the browser's memory. The Back
    // button does not lead to this page.
    window.location.replace("/login?reason=deleted");
  }

  return (
    <div>
      <Button variant="destructive" size="lg" onClick={() => dialog.current.showModal()}>
        {own.button}
      </Button>
      <dialog
        ref={dialog}
        aria-label={own.question}
        // Escape must not hide the question while the account is being deleted.
        onCancel={(event) => deleting && event.preventDefault()}
        onClose={clear}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border bg-card p-6 text-foreground shadow-lg backdrop:bg-black/40"
      >
        <form key={round} onSubmit={deleteNow} className="space-y-4">
          <p className="text-lg font-semibold text-ink">{own.question}</p>
          <p className="text-sm">{own.warning}</p>
          {/* Tells password managers which account the password belongs to. */}
          <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
          <PasswordField name="password" label={texts.currentPassword} texts={passwordTexts} autoComplete="current-password" required />
          <FormMessage error={problem && (own.errors[problem] ?? own.errors.tryAgain)}>
            {problem === "signedOut" && <TextLink href="/login">{signInText}</TextLink>}
          </FormMessage>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="lg" disabled={deleting} onClick={() => dialog.current.close()}>
              {own.cancel}
            </Button>
            <Button type="submit" variant="destructive" size="lg" disabled={deleting}>
              {deleting ? own.pending : own.delete}
            </Button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
