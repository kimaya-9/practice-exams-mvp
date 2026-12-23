import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CircleCheck } from "lucide-react";
import { FormMessage, TextLink } from "@/components/auth-form";
import { ExamDetails } from "@/components/exam-details";
import { isExamId, isJustCreated } from "@/lib/exam-view";
import { createClient } from "@/lib/supabase/server";
import { getTexts } from "@/lib/texts";

export async function generateMetadata() {
  return { title: (await getTexts()).exam.title };
}

export default function ExamPage({ params, searchParams }) {
  return (
    <div data-fill className="-my-8 flex flex-1 flex-col">
      {/* Reads the address and the login cookie, so it renders inside Suspense. */}
      <Suspense fallback={<div className="h-64 rounded-xl border bg-card" />}>
        <Exam params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Exam({ params, searchParams }) {
  const { exam: texts } = await getTexts();
  const { id } = await params;
  if (!isExamId(id)) notFound();

  // Row Level Security only returns the parent's own exams, so someone else's
  // exam looks exactly like one that does not exist.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("exams")
    .select("school_class, subject, topics, difficulty, language, status, version, created_at, questions(number, question, answer)")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error(`Exam page: not loaded (code ${error.code || "none"})`);
    return (
      <FormMessage error={texts.loadError}>
        <TextLink href="/">{texts.back}</TextLink>
      </FormMessage>
    );
  }
  if (!data) notFound();

  return (
    <div className="flex flex-1 flex-col gap-2">
      {isJustCreated(await searchParams, data.status) && (
        <div
          role="status"
          className="flex items-center gap-4 rounded-xl border-2 border-primary bg-primary/10 px-4 py-2 shadow-sm"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <CircleCheck aria-hidden="true" className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="text-lg font-semibold text-ink">{texts.createdTitle}</p>
            <p className="text-sm">{texts.createdText}</p>
          </div>
        </div>
      )}
      <ExamDetails exam={data} texts={texts} />
    </div>
  );
}
