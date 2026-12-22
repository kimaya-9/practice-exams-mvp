import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { EmptyExams } from "@/components/empty-exams";
import { Greeting } from "@/components/greeting";
import { buttonVariants } from "@/components/ui/button";
import { readName } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { getTexts } from "@/lib/texts";
import { cn } from "@/lib/utils";

export default async function MyExamsPage() {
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
        <h2 className="text-xl font-semibold tracking-tight">{myExams.title}</h2>
        <EmptyExams>{myExams.empty}</EmptyExams>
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
