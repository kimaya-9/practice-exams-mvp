import { BrandName } from "@/components/brand";
import { Logo } from "@/components/logo";
import { SubjectIcon } from "@/components/subject-icon";
import { classLabel, examTextProps, sortQuestions, topicsLabel } from "@/lib/exam-view";
import { cn } from "@/lib/utils";

const LINES = [1, 2];

// The question paper for the child and the answer sheet for the parent.
// texts: the "exam" part of lib/texts in the language of the exam, not of the app.
export function PrintSheets({ exam, texts }) {
  const questions = sortQuestions(exam.questions);
  const { printing } = texts;

  return (
    <div className="relative isolate space-y-6 print:space-y-0">
      <Watermark />
      <Sheet exam={exam} texts={texts} title={printing.questionPaper} className="in-data-[print=answers]:print:hidden">
        <div className="flex gap-6 pt-3 text-sm">
          <Blank className="flex-2">{printing.name}</Blank>
          <Blank className="flex-1">{printing.date}</Blank>
        </div>
        <ol className="space-y-5 pt-6">
          {questions.map(({ number, question }) => (
            <Row key={number} number={number}>
              <p className="font-medium whitespace-pre-line wrap-anywhere">{question}</p>
              {LINES.map((line) => (
                <div key={line} data-line className="h-9 border-b border-neutral-400" />
              ))}
            </Row>
          ))}
        </ol>
      </Sheet>
      <Sheet exam={exam} texts={texts} title={printing.answerSheet} className="in-data-[print=questions]:print:hidden print:break-before-page">
        <ol className="space-y-2.5 pt-5">
          {questions.map(({ number, answer }) => (
            <Row key={number} number={number}>
              <p className="whitespace-pre-line wrap-anywhere">{answer}</p>
            </Row>
          ))}
        </ol>
      </Sheet>
    </div>
  );
}

// The faint name behind the text, on every printed page. It is a background, so
// "Background graphics" in the print window switches it on and off. On the screen
// it is invisible, but already loaded.
function Watermark() {
  return (
    <div
      aria-hidden="true"
      data-watermark
      className="pointer-events-none fixed inset-0 -z-10 bg-[url(/watermark.svg)] bg-contain bg-center bg-no-repeat opacity-0 [print-color-adjust:economy] print:opacity-100"
    />
  );
}

function Sheet({ exam, texts, title, className, children }) {
  return (
    <article
      {...examTextProps(exam.language)}
      aria-label={title}
      className={cn("rounded-sm border border-ink/30 bg-card p-5 text-black shadow-md [print-color-adjust:exact] sm:p-10 print:rounded-none print:border-0 print:bg-transparent print:p-0 print:shadow-none", className)}
    >
      <header className="space-y-1 border-b-2 border-black pb-3">
        <div data-brand className="flex items-center justify-center gap-1.5">
          <Logo className="size-9" />
          <BrandName className="text-xl" />
        </div>
        <div className="flex items-center gap-3 pt-1">
          <SubjectIcon subject={exam.subject} />
          <h2 className="min-w-0 flex-1 text-lg font-semibold tracking-tight wrap-anywhere sm:text-xl print:text-xl">
            {`${classLabel(exam.school_class, texts)} · ${exam.subject}`}
          </h2>
          <p className="shrink-0 text-right text-sm">
            <span className="block font-semibold">{title}</span>
            <span className="block">{`${texts.version} ${exam.version}`}</span>
          </p>
        </div>
        <p className="text-lg leading-6 wrap-anywhere">{`${topicsLabel(exam.topics, texts)}: ${exam.topics.join(", ")}`}</p>
      </header>
      {children}
    </article>
  );
}

// "Name: ________"
function Blank({ className, children }) {
  return (
    <p className={cn("flex items-end gap-2", className)}>
      {`${children}:`}
      <span className="h-7 flex-1 border-b border-neutral-400" />
    </p>
  );
}

// Never split between two pages.
function Row({ number, children }) {
  return (
    <li className="flex break-inside-avoid gap-3">
      <span className="w-7 shrink-0 font-semibold">{number}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  );
}
