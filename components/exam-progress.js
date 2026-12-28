import { Check } from "lucide-react";
import { PROGRESS_STEPS, currentStep } from "@/lib/exam-progress";
import { cn } from "@/lib/utils";

// Shows where the parent is on the way from the form to the paper. The steps are no
// links, because nobody can jump ahead. One low row, so an exam still fits the screen.
// state: see lib/exam-progress.js. texts: the "exam.progress" part of lib/texts.
export function ExamProgress({ state, texts }) {
  const current = currentStep(state);

  return (
    <nav aria-label={texts.label} className="print:hidden">
      {/* Phones have no room for five names. Screen readers read the list instead. */}
      <p aria-hidden="true" className="pb-1 text-xs font-medium text-ink md:hidden">
        {`${texts.step} ${current + 1} ${texts.of} ${PROGRESS_STEPS.length}: ${texts.steps[PROGRESS_STEPS[current]]}`}
      </p>
      <ol className="flex items-center gap-2 text-xs">
        {PROGRESS_STEPS.map((step, index) => {
          const done = index < current;
          const isCurrent = index === current;
          return (
            <li key={step} aria-current={isCurrent ? "step" : undefined} className="flex items-center gap-2 whitespace-nowrap not-first:flex-auto">
              {index > 0 && <span aria-hidden="true" className={cn("h-0.5 min-w-2 flex-1 rounded-full", index <= current ? "bg-emerald-600" : "bg-border")} />}
              {/* Green: done. Orange: now. Grey: later. */}
              <span className={cn("flex items-center gap-1.5", isCurrent && "rounded-full bg-brand-orange/15 md:pr-2.5")}>
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border-2 text-[0.6875rem] leading-none font-semibold",
                    done && "border-emerald-600 bg-emerald-600 text-white",
                    isCurrent && "border-brand-orange bg-brand-orange text-black",
                    !done && !isCurrent && "border-border bg-card text-muted-foreground"
                  )}
                >
                  {done ? <Check aria-hidden="true" className="size-3" strokeWidth={3} /> : index + 1}
                </span>
                <span className={cn("max-md:sr-only", isCurrent && "font-semibold text-ink", done && "text-emerald-800", !done && !isCurrent && "text-muted-foreground")}>
                  {texts.steps[step]}
                </span>
              </span>
              {done && <span className="sr-only">{texts.done}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
