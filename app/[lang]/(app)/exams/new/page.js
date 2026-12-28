import { BackLink } from "@/components/back-link";
import { NewExamForm } from "@/components/new-exam-form";
import { isDemoMode } from "@/lib/ai";
import { getTexts } from "@/lib/texts";

export async function generateMetadata() {
  return { title: (await getTexts()).newExam.title };
}

export default async function NewExamPage() {
  const { newExam, exam, header } = await getTexts();

  return (
    // On a laptop, everything fits without scrolling: see "Form fits a laptop
    // screen" in openspec/specs/exam-generation/spec.md before adding a row.
    <section className="mx-auto -my-7 max-w-3xl space-y-3">
      <div>
        <BackLink href="/">{exam.back}</BackLink>
        <div className="flex flex-wrap items-baseline gap-x-4">
          <h1 className="text-3xl font-semibold tracking-tight">{newExam.title}</h1>
          <p className="text-muted-foreground">{newExam.description}</p>
        </div>
      </div>
      {isDemoMode() && <p className="rounded-lg bg-primary/10 px-4 py-1 text-sm">{newExam.demoNote}</p>}
      {/* With the progress bar, because only the form knows when it is creating. */}
      <NewExamForm texts={newExam} examTexts={exam} signInText={header.signIn} />
    </section>
  );
}
