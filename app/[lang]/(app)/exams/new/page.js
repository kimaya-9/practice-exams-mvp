import { BackLink } from "@/components/back-link";
import { NewExamForm } from "@/components/new-exam-form";
import { NextSteps } from "@/components/next-steps";
import { isDemoMode } from "@/lib/ai";
import { getTexts } from "@/lib/texts";

export async function generateMetadata() {
  return { title: (await getTexts()).newExam.title };
}

export default async function NewExamPage() {
  const { newExam, exam, header } = await getTexts();

  return (
    <section className="mx-auto -mt-5 max-w-2xl space-y-6 lg:max-w-none">
      <div className="space-y-2">
        <BackLink href="/">{exam.back}</BackLink>
        <h1 className="text-3xl font-semibold tracking-tight">{newExam.title}</h1>
        <p className="text-muted-foreground">{newExam.description}</p>
      </div>
      {isDemoMode() && <p className="rounded-xl bg-primary/10 px-4 py-3 text-sm">{newExam.demoNote}</p>}
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <NewExamForm texts={newExam} examTexts={exam} signInText={header.signIn} />
      </div>
      <NextSteps title={newExam.nextTitle} steps={newExam.next} />
    </section>
  );
}
