import { TextLink } from "@/components/auth-form";
import { getTexts } from "@/lib/texts";

export default async function NotFound() {
  const { notFound } = await getTexts();

  return (
    <section className="space-y-2">
      <h1 className="text-3xl font-semibold tracking-tight">{notFound.title}</h1>
      <p className="text-muted-foreground">{notFound.description}</p>
      <p>
        <TextLink href="/">{notFound.home}</TextLink>
      </p>
    </section>
  );
}
