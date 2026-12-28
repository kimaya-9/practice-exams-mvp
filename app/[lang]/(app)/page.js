import { Suspense } from "react";
import Link from "next/link";
import { Plus, Printer } from "lucide-react";
import { FormMessage } from "@/components/auth-form";
import { EmptyExams } from "@/components/empty-exams";
import { ExamList } from "@/components/exam-list";
import { ExamNotice } from "@/components/exam-notice";
import { Greeting } from "@/components/greeting";
import { PageLinks } from "@/components/page-links";
import { buttonVariants } from "@/components/ui/button";
import { groupVersions, justApproved, pageOfExams, printAddress, versionName } from "@/lib/exam-view";
import { readName } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { getTexts } from "@/lib/texts";
import { cn } from "@/lib/utils";

export default async function MyExamsPage({ searchParams }) {
  const { myExams } = await getTexts();

  return (
    <div className="space-y-10">
      <section className="flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0 space-y-2">
          {/* Reads the login cookie, so it renders inside Suspense. */}
          <Suspense fallback={<div className="h-9 sm:h-10" />}>
            <ParentGreeting />
          </Suspense>
          <p className="text-muted-foreground">{myExams.ready}</p>
        </div>
        <Link href="/exams/new" className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base")}>
          <Plus aria-hidden="true" />
          {myExams.newExam}
        </Link>
      </section>
      <section className="space-y-4">
        <h2 tabIndex={-1} className="outline-none text-xl font-semibold tracking-tight">{myExams.title}</h2>
        <Suspense fallback={<div className="h-64 rounded-2xl border border-dashed bg-card" />}>
          <ParentExams searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
}

async function ParentGreeting() {
  const { myExams } = await getTexts();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return <Greeting texts={myExams.greeting} firstName={readName(data.user).firstName} />;
}

async function ParentExams({ searchParams }) {
  const { myExams, exam } = await getTexts();
  // Row Level Security only returns the exams of the signed-in parent.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("exams")
    .select("id, school_class, subject, topics, status, version, series_id, created_at")
    .order("created_at", { ascending: false });
  if (error) {
    console.error(`My exams: not loaded (code ${error.code || "none"})`);
    return <FormMessage error={myExams.loadError} />;
  }
  if (data.length === 0) return <EmptyExams>{myExams.empty}</EmptyExams>;

  const query = await searchParams;
  const { page, pages, groups } = pageOfExams(groupVersions(data), query.page);
  const approved = justApproved(data, query);
  return (
    <>
      {approved && (
        <ExamNotice
          title={exam.approving.doneTitle}
          text={exam.approving.doneText.replace("{name}", () => versionName(approved, exam))}
        >
          <Link href={printAddress(approved.id)} className={cn(buttonVariants({ size: "lg" }), "my-1")}>
            <Printer aria-hidden="true" />
            {exam.printing.open}
          </Link>
        </ExamNotice>
      )}
      <ExamList groups={groups} texts={exam} />
      <PageLinks page={page} pages={pages} texts={myExams.pages} />
    </>
  );
}
