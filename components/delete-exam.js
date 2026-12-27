"use client";

import { useLayoutEffect, useRef, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { remove } from "@/app/[lang]/(app)/exams/[id]/actions";
import { FormMessage, TextLink } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { whyActionFailed } from "@/lib/failed-action";

// The bin of one version in "My exams". It asks first, because nothing can bring
// the exam back. name: e.g. "Version 2 of Class 5 · English".
export function DeleteExam({ id, name, topics, texts, signInText }) {
  const [problem, setProblem] = useState(null); // A word in texts.errors, or null.
  const [deleting, startDeleting] = useTransition();
  const dialog = useRef(null);
  const question = texts.question.replace("{name}", () => name);

  // Next.js keeps earlier pages hidden. A question left open there would block
  // the next page.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element.close();
  }, []);

  // A message from an earlier try must not be there again.
  function ask() {
    setProblem(null);
    dialog.current.showModal();
  }

  function deleteNow() {
    // This button disappears with the exam, so the keyboard continues at the title.
    const title = dialog.current.closest("section")?.querySelector("h2");
    setProblem(null);
    startDeleting(async () => {
      const { error } = await sendRemoval(id);
      if (error) return startDeleting(() => setProblem(error));
      dialog.current?.close();
      title?.focus();
    });
  }

  return (
    <>
      <button
        type="button"
        aria-label={texts.button.replace("{name}", () => name)}
        title={texts.delete}
        onClick={ask}
        className="relative z-10 grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-destructive/10 hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Trash2 aria-hidden="true" className="size-4" />
      </button>
      <dialog
        ref={dialog}
        aria-label={question}
        // Escape must not hide the question while the exam is being deleted.
        onCancel={(event) => deleting && event.preventDefault()}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border bg-card p-6 text-foreground shadow-lg backdrop:bg-black/40"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="text-lg font-semibold wrap-anywhere text-ink">{question}</p>
            <p translate="no" className="wrap-anywhere text-muted-foreground">{topics}</p>
          </div>
          <p className="text-sm">{texts.warning}</p>
          <FormMessage error={problem && (texts.errors[problem] ?? texts.errors.tryAgain)}>
            {problem === "signedOut" && <TextLink href="/login">{signInText}</TextLink>}
          </FormMessage>
          <div className="flex flex-wrap justify-end gap-2">
            {/* First, so it has the keyboard when the question opens. */}
            <Button variant="outline" size="lg" disabled={deleting} onClick={() => dialog.current.close()}>
              {texts.cancel}
            </Button>
            <Button variant="destructive" size="lg" disabled={deleting} onClick={deleteNow}>
              {deleting ? texts.pending : texts.delete}
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}

// Signed out, no connection, or a new version of the app was published meanwhile.
async function sendRemoval(id) {
  try {
    return await remove(id);
  } catch {
    return { error: await whyActionFailed() };
  }
}
