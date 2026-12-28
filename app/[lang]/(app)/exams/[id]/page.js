import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FormMessage } from "@/components/auth-form";
import { BackLink } from "@/components/back-link";
import { ExamDetails } from "@/components/exam-details";
import { ExamNotice } from "@/components/exam-notice";
import { ExamProgress } from "@/components/exam-progress";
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
    .select("id, series_id, school_class, subject, topics, difficulty, language, status, version, created_at, questions(number, question, answer, original_question, original_answer)")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error(`Exam page: not loaded (code ${error.code || "none"})`);
    return (
      <FormMessage error={texts.loadError}>
        <BackLink href="/">{texts.back}</BackLink>
      </FormMessage>
    );
  }
  if (!data) notFound();

  const { data: versions, error: versionsError } = await supabase
    .from("exams")
    .select("id, version")
    .eq("series_id", data.series_id)
    .order("version");
  // The exam itself can still be shown.
  if (versionsError) console.error(`Exam page: versions not loaded (code ${versionsError.code || "none"})`);

  return (
    <div className="flex flex-1 flex-col gap-2">
      <ExamProgress state={data.status} texts={texts.progress} />
      {isJustCreated(await searchParams, data.status) && (
        <ExamNotice title={texts.createdTitle} text={texts.createdText} />
      )}
      <ExamDetails exam={data} versions={versions ?? []} texts={texts} />
    </div>
  );
}
