"use client";

import { useId, useRef, useState, useTransition } from "react";
import { saveQuestions } from "@/app/[lang]/(app)/exams/[id]/actions";
import { FormMessage, inputClassName } from "@/components/auth-form";
import { useLeaveWarning } from "@/components/leave-warning";
import { Button } from "@/components/ui/button";
import { checkEdits, isSame, originalOf, switchField } from "@/lib/exam-edit";
import { examAddress, examTextProps } from "@/lib/exam-view";
import { USE_EVENT } from "@/lib/last-use";
import { cn } from "@/lib/utils";

// The questions and answers as text fields. questions: as stored, in order.
// onClose is called with "saved" or "cancelled".
export function ExamEditor({ exam, questions, texts, onClose }) {
  // What the fields started with. Only what the parent changed is sent, so a
  // change saved in another tab meanwhile is not undone.
  const [start] = useState(questions);
  const [draft, setDraft] = useState(() => questions.map(({ number, question, answer }) => ({ number, question, answer })));
  // Changes that are switched off, e.g. { "3-answer": "…" }.
  const [asides, setAsides] = useState({});
  const [problem, setProblem] = useState(null); // { error, fields }
  const [pending, startTransition] = useTransition();
  const form = useRef(null);

  const changed = draft.some(({ question, answer }, index) => question !== start[index].question || answer !== start[index].answer);
  useLeaveWarning(changed, texts.editing.leave);

  function change(number, field, value, aside = null) {
    setDraft((items) => items.map((item) => (item.number === number ? { ...item, [field]: value } : item)));
    setAsides((all) => ({ ...all, [`${number}-${field}`]: aside }));
    // Typing counts as using the app (components/idle-watch.js).
    window.dispatchEvent(new Event(USE_EVENT));
  }

  function save(event) {
    event.preventDefault();
    const { changes, errors } = checkEdits(start, draft);
    if (!changes) return showProblem({ error: "invalid", fields: errors });
    if (changes.length === 0) return onClose("cancelled");
    setProblem(null);
    startTransition(async () => {
      const result = await send(exam.id, changes);
      startTransition(() => (result.ok ? onClose("saved") : showProblem(result)));
    });
  }

  function showProblem(next) {
    setProblem(next);
    // Once the fields are marked, the keyboard goes to the first one.
    if (next.fields) setTimeout(() => form.current?.querySelector("[aria-invalid=true]")?.focus());
  }

  return (
    <form ref={form} onSubmit={save} noValidate className="flex flex-1 flex-col">
      {/* One box per question, so it is clear which answer belongs to it. */}
      <ol className="flex-1 space-y-4 py-4">
        {draft.map(({ number, ...values }, index) => (
          <li key={number} className="flex gap-3 rounded-lg border-2 border-ink/25 p-3 sm:p-4">
            <h3 aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{number}</h3>
            <div className="min-w-0 flex-1 space-y-3">
              {["question", "answer"].map((field) => (
                <TextField
                  key={field}
                  label={texts[field]}
                  number={number}
                  value={values[field]}
                  original={originalOf(start[index])[field]}
                  aside={asides[`${number}-${field}`]}
                  error={texts.editing.fieldErrors[problem?.fields?.[number]?.[field]]}
                  autoFocus={index === 0 && field === "question"}
                  readOnly={pending}
                  onChange={(value, aside) => change(number, field, value, aside)}
                  texts={texts.editing}
                  examText={examTextProps(exam.language)}
                />
              ))}
            </div>
          </li>
        ))}
      </ol>
      {/* Stays in view while the parent scrolls through the questions. */}
      <div className="sticky bottom-0 -mx-4 space-y-2 border-t bg-card px-4 py-3 sm:-mx-6 sm:px-6">
        {exam.status === "approved" && <p className="text-sm">{texts.editing.approvedNote}</p>}
        <FormMessage error={texts.editing.errors[problem?.error]}>
          {problem?.error === "signedOut" && (
            // A new tab, so the typed text stays on this page.
            <a
              href={`/login?next=${encodeURIComponent(examAddress(exam.id))}`}
              target="_blank"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {texts.editing.signIn}
            </a>
          )}
        </FormMessage>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? texts.editing.pending : texts.editing.save}
          </Button>
          <Button variant="outline" size="lg" disabled={pending} onClick={() => onClose("cancelled")}>
            {texts.editing.cancel}
          </Button>
        </div>
      </div>
    </form>
  );
}

function TextField({ label, number, value, original, aside, error, readOnly, onChange, texts, examText, ...props }) {
  const id = useId();
  const isChanged = !isSame(value, original);

  function toggle() {
    const next = switchField({ text: value, aside }, original);
    onChange(next.text, next.aside);
  }

  return (
    <div className="min-w-0 space-y-1">
      <label htmlFor={id} className="text-sm text-muted-foreground">
        {label}
        <span className="sr-only"> {number}</span>
      </label>
      <textarea
        id={id}
        rows={2}
        value={value}
        readOnly={readOnly}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(inputClassName, "field-sizing-content block h-auto max-h-60 min-h-10 scroll-mb-40 py-2")}
        {...examText}
        {...props}
      />
      {error && <p id={`${id}-error`} className="text-sm text-destructive">{error}</p>}
      {(isChanged || aside != null) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-lg bg-muted px-3 py-2 text-sm">
          <label className="flex shrink-0 items-center gap-2 self-start font-medium">
            <input type="checkbox" checked={isChanged} disabled={readOnly} onChange={toggle} className="size-4 accent-primary" />
            {texts.useChange}
            <span className="sr-only">: {label} {number}</span>
          </label>
          {/* The text that is not used at the moment. */}
          <p className="min-w-0 flex-1 basis-60 whitespace-pre-line wrap-anywhere">
            <span className="text-muted-foreground">{isChanged ? texts.original : texts.myChange}:</span>{" "}
            <span {...examText}>{isChanged ? original : aside}</span>
          </p>
        </div>
      )}
    </div>
  );
}

// No connection, or a new version of the app was published meanwhile.
async function send(id, changes) {
  try {
    return await saveQuestions(id, changes);
  } catch {
    return { error: "tryAgain" };
  }
}
