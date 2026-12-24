"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FormMessage, RequiredMark, TextLink, inputClassName } from "@/components/auth-form";
import { Button } from "@/components/ui/button";
import { CLASSES, DIFFICULTIES, EXAM_LANGUAGES, MAX_QUESTIONS, MIN_QUESTIONS, checkExamRequest, splitTopics } from "@/lib/exam";
import { classLabel, examAddress, languageForSubject, subjectsFor, topicExampleFor, topicsLabel } from "@/lib/exam-view";
import { cn } from "@/lib/utils";

const neverChanges = () => () => {};
const OTHER = "other";

// texts: newExam, examTexts: exam, signInText: the link shown when signed out.
export function NewExamForm({ texts, examTexts, signInText }) {
  const router = useRouter();
  const formRef = useRef(null);
  const busy = useRef(false);
  const created = useRef(false);
  const [pending, startTransition] = useTransition();
  // Until the page has fully loaded, the browser would send the form itself: the
  // entries would be lost and appear in the address. So the button stays off.
  const ready = useSyncExternalStore(neverChanges, () => true, () => false);
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState(null);
  const [schoolClass, setSchoolClass] = useState("");
  // The choice in the subject list; with OTHER, a text field holds the subject.
  const [subject, setSubject] = useState("");
  const ownSubject = subject === OTHER;
  // null: the parent has not opened the language list, so it follows the subject.
  const [ownLanguage, setOwnLanguage] = useState(null);
  const [choosesLanguage, setChoosesLanguage] = useState(false);
  const language = ownLanguage ?? languageForSubject(subject, examTexts);
  const [topicsText, setTopicsText] = useState("");
  const topics = splitTopics(topicsText);
  const subjects = subjectsFor(schoolClass, texts.subjects);

  // Next.js keeps earlier pages hidden instead of removing them. After an exam
  // was created, the form must be empty when the parent comes back.
  useEffect(() => {
    const form = formRef.current;
    return () => {
      if (created.current) form.reset();
      created.current = false;
    };
  }, []);

  function changeClass(value) {
    setSchoolClass(value);
    const stays = subject === OTHER || subjectsFor(value, texts.subjects).includes(subject);
    if (!stays) setSubject("");
  }

  // Opening the list is already a choice: a parent who keeps the language shown
  // does not change anything, so the list itself would not report it.
  function chooseLanguage() {
    setOwnLanguage(language);
    setChoosesLanguage(true);
  }

  function clear() {
    setSchoolClass("");
    setSubject("");
    setTopicsText("");
    setOwnLanguage(null);
    setChoosesLanguage(false);
  }

  function showErrors(fields) {
    setErrors(fields);
    setProblem("invalid");
    const first = [...formRef.current.elements].find((element) => fields[element.name]);
    first?.focus();
  }

  function submit(event) {
    event.preventDefault();
    // A fast double click arrives before the button is disabled.
    if (busy.current) return;

    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form);
    const count = values.numQuestions.trim();
    const input = { ...values, numQuestions: count ? Number(count) : null };
    const check = checkExamRequest(input);
    if (!check.exam) return showErrors(check.errors);

    busy.current = true;
    setErrors({});
    setProblem(null);
    startTransition(async () => {
      const answer = await createExam(input);
      busy.current = false;
      // After "await", React needs a new transition for further changes.
      startTransition(() => {
        if (answer.id) {
          created.current = true;
          router.push(examAddress(answer.id, { created: true }));
          // Otherwise the Back button shows the remembered list without this exam.
          router.refresh();
        } else if (answer.error === "invalid" && answer.fields) {
          showErrors(answer.fields);
        } else {
          setProblem(texts.errors[answer.error] ? answer.error : "tryAgain");
        }
      });
    });
  }

  const field = (name) => ({ name, texts, error: texts.fieldErrors[name][errors[name]] });

  return (
    <form ref={formRef} onSubmit={submit} onReset={clear} noValidate className="space-y-5">
      <p className="text-sm text-muted-foreground">
        <RequiredMark /> {texts.requiredNote}
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField {...field("schoolClass")}>
          {(props) => (
            <select {...props} value={schoolClass} onChange={(event) => changeClass(event.target.value)}>
              <option value="" disabled>
                {texts.chooseClass}
              </option>
              <Options values={CLASSES} label={(value) => classLabel(value, examTexts)} />
            </select>
          )}
        </FormField>
        <div className="space-y-5">
          <FormField {...field("subject")} error={ownSubject ? undefined : field("subject").error}>
            {(props) => (
              <select
                {...props}
                name={ownSubject ? "subjectChoice" : "subject"}
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
              >
                <option value="" disabled>
                  {texts.chooseSubject}
                </option>
                <Options values={subjects} label={(value) => value} />
                <option value={OTHER}>{texts.otherSubject}</option>
              </select>
            )}
          </FormField>
          {ownSubject && (
            <FormField {...field("subject")} label={texts.ownSubject}>
              {(props) => <input {...props} type="text" autoComplete="off" />}
            </FormField>
          )}
        </div>
      </div>
      <FormField {...field("topics")} label={topicsLabel(topics, texts)} hint={texts.topicsHint}>
        {(props) => (
          <>
            {/* One line high; grows with long lists. */}
            <textarea
              {...props}
              rows={1}
              value={topicsText}
              onChange={(event) => setTopicsText(event.target.value)}
              placeholder={`${texts.example} ${topicExampleFor(schoolClass, subject, texts)}`}
              className={cn(props.className, "field-sizing-content h-auto max-h-60 min-h-10 py-2")}
            />
            {topics.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <ul aria-label={topics.length === 1 ? texts.yourTopic : texts.yourTopics} className="contents">
                  {topics.map((topic) => (
                    <li key={topic} className="max-w-full rounded-full bg-primary/10 px-3 py-1 text-sm wrap-anywhere text-ink">
                      {topic}
                    </li>
                  ))}
                </ul>
                <span className="text-sm text-muted-foreground">
                  {topics.length} {texts.topicsUsed}
                </span>
              </div>
            )}
          </>
        )}
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField {...field("difficulty")}>
          {(props) => (
            <select {...props} defaultValue="medium">
              <Options values={DIFFICULTIES} label={(value) => examTexts.difficulties[value]} />
            </select>
          )}
        </FormField>
        <FormField {...field("numQuestions")} hint={texts.numQuestionsHint}>
          {(props) => (
            <input {...props} type="number" inputMode="numeric" min={MIN_QUESTIONS} max={MAX_QUESTIONS} defaultValue={10} />
          )}
        </FormField>
      </div>
      {choosesLanguage ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField {...field("language")}>
            {(props) => (
              <select {...props} autoFocus value={language} onChange={(event) => setOwnLanguage(event.target.value)}>
                <Options values={EXAM_LANGUAGES} label={(value) => examTexts.languages[value]} />
              </select>
            )}
          </FormField>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <input type="hidden" name="language" value={language} />
          <span aria-live="polite">{texts.languageNotes[language]}</span>
          <button
            type="button"
            onClick={chooseLanguage}
            className="rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {texts.changeLanguage}
          </button>
        </div>
      )}
      <FormMessage error={problem && texts.errors[problem]}>
        {problem === "signedOut" && <TextLink href="/login?next=/exams/new">{signInText}</TextLink>}
      </FormMessage>
      {/* Always on the page, so screen readers notice when the text appears. */}
      <p role="status" className="sr-only">
        {pending ? texts.pending : ""}
      </p>
      <Button type="submit" size="lg" className="h-11 px-5 text-base" disabled={!ready || pending}>
        {pending ? texts.pending : texts.submit}
      </Button>
    </form>
  );
}

// Label, field, hint and error message, connected for screen readers.
function FormField({ name, texts, label = texts[name], error, hint, children }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
        <RequiredMark />
      </label>
      {children({
        id,
        name,
        required: true,
        className: inputClassName,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function Options({ values, label }) {
  return values.map((value) => (
    <option key={value} value={value}>
      {label(value)}
    </option>
  ));
}

// Returns { id } or { error, fields }.
async function createExam(input) {
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    return await response.json();
  } catch {
    return { error: "tryAgain" };
  }
}
