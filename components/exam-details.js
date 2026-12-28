"use client";

import { useLayoutEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, CopyPlus, Pencil, Printer } from "lucide-react";
import { approve } from "@/app/[lang]/(app)/exams/[id]/actions";
import { FormMessage, TextLink } from "@/components/auth-form";
import { BackLink } from "@/components/back-link";
import { ExamEditor } from "@/components/exam-editor";
import { ExamStatus } from "@/components/exam-status";
import { SubjectIcon } from "@/components/subject-icon";
import { Button, buttonVariants } from "@/components/ui/button";
import { isSameText, originalOf } from "@/lib/exam-edit";
import { requestExam } from "@/lib/request-exam";
import { subjectDesign } from "@/lib/subject-design";
import { cn } from "@/lib/utils";
import { classLabel, dateLabel, examAddress, examTextProps, isShortExam, listAddress, printAddress, sortQuestions, topicsLabel } from "@/lib/exam-view";

// Grows with the height of the window: 13 pixels at 720, 17 pixels from 1080.
const GROWING_TEXT = "md:text-[clamp(0.8125rem,calc(0.3125rem+1.11vh),1.0625rem)] md:leading-tight";

// One exam with its settings, questions and answers. React shows everything the
// parent or the AI wrote as plain text, so code in it never runs.
// "Edit" turns the questions into fields; "Approve" marks a draft as checked.
// versions: [{ id, version }], all versions of this exam in order.
export function ExamDetails({ exam, versions, texts }) {
  const [mode, setMode] = useState("read"); // "read", "edit", "saved" or "cancelled"
  const [problem, setProblem] = useState(null); // The message to show, or null.
  const [signedOut, setSignedOut] = useState(false);
  const [approving, startApproving] = useTransition();
  const [creating, startCreating] = useTransition();
  const busy = useRef(false);
  const router = useRouter();
  const pending = approving || creating;
  const isDraft = exam.status === "draft";
  const editing = mode === "edit";
  const questions = sortQuestions(exam.questions);
  const examText = examTextProps(exam.language);
  const settings = [
    [topicsLabel(exam.topics, texts), <span key="topics" translate="no">{exam.topics.join(", ")}</span>],
    [texts.difficulty, texts.difficulties[exam.difficulty]],
    [texts.language, texts.languages[exam.language] ?? exam.language],
    [texts.version, versions.length > 1 ? <VersionLinks key="versions" versions={versions} current={exam.id} label={texts.version} /> : <span key="version">{exam.version}</span>],
    [texts.created, dateLabel(exam.created_at, texts)],
  ];

  // Next.js keeps earlier pages. A message must not be there again later, but
  // text that is being edited may.
  useLayoutEffect(() => {
    return () => {
      setMode((current) => (current === "edit" ? current : "read"));
      setProblem(null);
    };
  }, []);

  function changeMode(next) {
    setProblem(null);
    setMode(next);
  }

  function showProblem(error, messages) {
    setProblem(messages[error] ?? messages.tryAgain);
    setSignedOut(error === "signedOut");
  }

  function approveNow() {
    setProblem(null);
    startApproving(async () => {
      const result = await sendApproval(exam.id, questions.map(({ number, question, answer }) => ({ number, question, answer })));
      startApproving(() => {
        // Shows the text that was changed in another tab.
        if (result.error === "changed") router.refresh();
        if (!result.ok) return showProblem(result.error, texts.approving.errors);
        // This exam is done: "My exams" confirms it.
        router.push(listAddress(1, { approved: exam.id }));
      });
    });
  }

  function createVersion() {
    // A fast double click arrives before the button is disabled.
    if (busy.current) return;
    busy.current = true;
    changeMode("read");
    startCreating(async () => {
      const answer = await requestExam({ versionOf: exam.id });
      busy.current = false;
      startCreating(() => {
        if (!answer.id) return showProblem(answer.error, texts.versions.errors);
        router.push(examAddress(answer.id, { created: true }));
        // Otherwise earlier pages do not know the new version.
        router.refresh();
      });
    });
  }

  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg px-4 py-1 text-sm", isDraft ? "bg-accent text-accent-foreground" : "bg-primary/10 text-ink")}>
        <BackLink href="/">{texts.back}</BackLink>
        <p>{isDraft ? texts.reminder : texts.approving.note}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 md:ml-auto">
          {!editing && questions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" disabled={pending} onClick={createVersion}>
                <CopyPlus aria-hidden="true" />
                {creating ? texts.versions.pending : texts.versions.create}
              </Button>
              {/* After saving or cancelling, the keyboard continues here. */}
              <Button variant="outline" size="sm" autoFocus={mode !== "read"} disabled={pending} onClick={() => changeMode("edit")}>
                <Pencil aria-hidden="true" />
                {texts.editing.edit}
              </Button>
              {isDraft && (
                <Button size="sm" disabled={pending} onClick={approveNow}>
                  <Check aria-hidden="true" />
                  {approving ? texts.approving.pending : texts.approving.approve}
                </Button>
              )}
              {!isDraft && (
                <Link href={printAddress(exam.id)} className={buttonVariants({ size: "sm" })}>
                  <Printer aria-hidden="true" />
                  {texts.printing.open}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
      <FormMessage error={problem} message={mode === "saved" && texts.editing.saved}>
        {signedOut && (
          <TextLink href={`/login?next=${encodeURIComponent(examAddress(exam.id))}`}>{texts.approving.signIn}</TextLink>
        )}
      </FormMessage>
      {/* The sheet: everything on it belongs to the exam. */}
      <article className="relative flex flex-1 flex-col rounded-sm border border-ink/30 bg-card px-4 pt-2 shadow-md sm:px-6">
        <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1 rounded-t-sm", subjectDesign(exam.subject).edge)} />
        <header className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <SubjectIcon subject={exam.subject} className="size-8" />
            <h1 className="min-w-0 text-center text-2xl font-semibold tracking-tight wrap-anywhere text-ink">
              {classLabel(exam.school_class, texts)} · {exam.subject}
            </h1>
            <ExamStatus status={exam.status} texts={texts} />
          </div>
          {/* The gaps show the darker background as lines, like a table. */}
          <dl className="grid grid-cols-2 gap-px border border-ink/30 bg-ink/30 text-sm md:grid-cols-[1fr_auto_auto_auto_auto]">
            {settings.map(([label, value]) => (
              <div key={label} className="flex min-w-0 flex-wrap gap-x-1.5 bg-card px-3 py-1 md:flex-nowrap first:col-span-2 md:first:col-span-1">
                <dt className="shrink-0 text-muted-foreground">{label}:</dt>
                <dd className="min-w-0 font-medium wrap-anywhere">{value}</dd>
              </div>
            ))}
          </dl>
        </header>
        <h2 className="sr-only">{texts.questions}</h2>
        {questions.length === 0 && <p className="py-3 text-muted-foreground">{texts.noQuestions}</p>}
        {editing ? (
          <ExamEditor exam={exam} questions={questions} texts={texts} onClose={changeMode} />
        ) : (
          <QuestionList questions={questions} examText={examText} texts={texts} />
        )}
      </article>
    </div>
  );
}

// "1 2 3": the open version is marked, the others are links.
function VersionLinks({ versions, current, label }) {
  return (
    <span className="flex flex-wrap gap-1">
      {versions.map(({ id, version }) => {
        const isOpen = id === current;
        return (
          <Link
            key={id}
            href={examAddress(id)}
            aria-label={`${label} ${version}`}
            aria-current={isOpen ? "page" : undefined}
            className={cn(
              "min-w-6 rounded px-1.5 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              isOpen ? "bg-primary text-primary-foreground" : "text-primary underline underline-offset-4 hover:bg-accent"
            )}
          >
            {version}
          </Link>
        );
      })}
    </span>
  );
}

// No connection, or a new version of the app was published meanwhile.
async function sendApproval(id, seen) {
  try {
    return await approve(id, seen);
  } catch {
    return { error: "tryAgain" };
  }
}

// One question per row; the rows share the free height of the page.
function QuestionList({ questions, examText, texts }) {
  const isShort = isShortExam(questions.length);
  return (
    <ol className={cn("grid flex-1 text-[0.9375rem]", isShort && GROWING_TEXT)}>
      {questions.map(({ number, question, answer, ...original }) => (
        <li key={number} className={cn("flex items-center gap-2 border-t border-ink/30 py-2 first:border-t-0", isShort && "md:py-0.5")}>
          <h3 className="w-7 shrink-0 font-semibold text-primary">
            <span className="sr-only">{texts.question} </span>
            {number}
          </h3>
          <div className="min-w-0 flex-1">
            <p {...examText} className="font-medium whitespace-pre-line wrap-anywhere">{question}</p>
            <p className="whitespace-pre-line wrap-anywhere">
              <span className="text-muted-foreground">{texts.answer}:</span> <span {...examText}>{answer}</span>
            </p>
          </div>
          {!isSameText({ question, answer }, originalOf({ question, answer, ...original })) && (
            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{texts.editing.changed}</span>
          )}
        </li>
      ))}
    </ol>
  );
}
