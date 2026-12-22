import { getTexts } from "@/lib/texts";

export default async function MyExamsPage() {
  const { myExams } = await getTexts();

  return (
    <section className="space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight">{myExams.title}</h1>
      <p className="text-muted-foreground">{myExams.empty}</p>
    </section>
  );
}
