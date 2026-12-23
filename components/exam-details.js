import { TextLink } from "@/components/auth-form";
import { ExamStatus } from "@/components/exam-status";
import { cn } from "@/lib/utils";
import { classLabel, dateLabel, examTextProps, isShortExam, sortQuestions, topicsLabel } from "@/lib/exam-view";

// Grows with the height of the window: 14 pixels at 720, 20 pixels from 1080.
const GROWING_TEXT = "md:text-[clamp(0.875rem,calc(0.125rem+1.67vh),1.25rem)] md:leading-tight";

// One exam with its settings, questions and answers. React shows everything the
// parent or the AI wrote as plain text, so code in it never runs.
export function ExamDetails({ exam, texts }) {
  const questions = sortQuestions(exam.questions);
  const examText = examTextProps(exam.language);
  const settings = [
    [topicsLabel(exam.topics, texts), <span key="topics" translate="no">{exam.topics.join(", ")}</span>],
    [texts.difficulty, texts.difficulties[exam.difficulty]],
    [texts.language, texts.languages[exam.language] ?? exam.language],
    [texts.version, exam.version],
    [texts.created, dateLabel(exam.created_at, texts)],
  ];

  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-accent px-4 py-1 text-sm">
        <p className="text-accent-foreground">{texts.reminder}</p>
        <TextLink href="/">{texts.back}</TextLink>
      </div>
      {/* The sheet: everything on it belongs to the exam. */}
      <article className="flex flex-1 flex-col rounded-sm border border-ink/30 bg-card px-4 pt-2 shadow-md sm:px-6">
        <header className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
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
        {/* One question per row; the rows share the free height of the page. */}
        <ol className={cn("grid flex-1", isShortExam(questions.length) && GROWING_TEXT)}>
          {questions.map(({ number, question, answer }) => (
            <li key={number} className={cn("flex items-center gap-2 border-t py-2 first:border-t-0", isShortExam(questions.length) && "md:py-0.5")}>
              <h3 className="w-7 shrink-0 font-semibold text-primary">
                <span className="sr-only">{texts.question} </span>
                {number}
              </h3>
              <div className="min-w-0">
                <p {...examText} className="font-medium whitespace-pre-line wrap-anywhere">{question}</p>
                <p className="whitespace-pre-line wrap-anywhere">
                  <span className="text-muted-foreground">{texts.answer}:</span> <span {...examText}>{answer}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </article>
    </div>
  );
}
