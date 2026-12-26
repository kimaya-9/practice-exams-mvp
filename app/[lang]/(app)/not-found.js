import { BackLink } from "@/components/back-link";
import { getTexts } from "@/lib/texts";

export default async function NotFound() {
  const { notFound } = await getTexts();

  return (
    <section className="space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight">{notFound.title}</h1>
      <p className="text-muted-foreground">{notFound.description}</p>
      <p>
        <BackLink href="/">{notFound.home}</BackLink>
      </p>
    </section>
  );
}
