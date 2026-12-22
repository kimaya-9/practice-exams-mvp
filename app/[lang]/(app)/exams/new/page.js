import { getTexts } from "@/lib/texts";

export async function generateMetadata() {
  return { title: (await getTexts()).newExam.title };
}

export default async function NewExamPage() {
  const { newExam } = await getTexts();

  return (
    <section className="space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight">{newExam.title}</h1>
      <p className="text-muted-foreground">{newExam.description}</p>
    </section>
  );
}
