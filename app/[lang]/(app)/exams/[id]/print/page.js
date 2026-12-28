import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FormMessage } from "@/components/auth-form";
import { BackLink } from "@/components/back-link";
import { ExamProgress } from "@/components/exam-progress";
import { PrintButtons } from "@/components/print-buttons";
import { PrintSheets } from "@/components/print-sheets";
import { examAddress } from "@/lib/exam-view";
import { loadPrintExam, pdfNames } from "@/lib/print-exam";
import { createClient } from "@/lib/supabase/server";
import { getTexts, textsIn } from "@/lib/texts";

export async function generateMetadata() {
  return { title: (await getTexts()).exam.printing.title };
}

export default function PrintPage({ params }) {
  // Reads the address and the login cookie, so it renders inside Suspense.
  return (
    <Suspense fallback={<div className="h-64 rounded-xl border bg-card" />}>
      <Print params={params} />
    </Suspense>
  );
}

async function Print({ params }) {
  const { exam: texts } = await getTexts();
  const { printing } = texts;
  const { id } = await params;
  const { exam, problem } = await loadPrintExam(await createClient(), id);
  if (problem === "notFound") notFound();

  return (
    <section className="-mt-5 space-y-4 print:mt-0">
      <div className="space-y-3 print:hidden">
        <BackLink href={examAddress(id)}>{printing.back}</BackLink>
        <h1 className="text-3xl font-semibold tracking-tight">{printing.title}</h1>
        {exam && <ExamProgress state="approved" texts={texts.progress} />}
        {problem === "loadError" && <FormMessage error={texts.loadError} />}
        {problem === "draft" && <p className="rounded-xl bg-accent px-4 py-3 text-accent-foreground">{printing.draft}</p>}
        {exam && (
          <>
            <p className="text-sm text-muted-foreground">{printing.hint}</p>
            <PrintButtons texts={printing} names={pdfNames(exam, textsIn(exam.language).exam)} />
          </>
        )}
      </div>
      {exam && <PrintSheets exam={exam} texts={textsIn(exam.language).exam} />}
    </section>
  );
}
