import { getTexts } from "@/lib/texts";

export async function SiteFooter() {
  const { footer } = await getTexts();

  return (
    <footer className="border-t">
      <p className="mx-auto max-w-5xl px-4 py-2 text-sm text-muted-foreground">{footer}</p>
    </footer>
  );
}
