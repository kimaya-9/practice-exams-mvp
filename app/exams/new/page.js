export const metadata = { title: "New exam · PrepPilot" };

export default function NewExamPage() {
  return (
    <section className="space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight">New exam</h1>
      <p className="text-muted-foreground">
        Here you will choose class, subject and topics for a new practice exam.
      </p>
    </section>
  );
}
