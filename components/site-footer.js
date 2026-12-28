import { Suspense } from "react";
import { FooterText, ShortFooterText } from "@/components/footer-text";
import { getTexts } from "@/lib/texts";

export async function SiteFooter() {
  const { footer } = await getTexts();

  return (
    <footer className="border-t print:hidden">
      <p className="mx-auto max-w-5xl px-4 py-2 text-sm text-muted-foreground">
        {/* Only the address of an exam is not known in advance. */}
        <Suspense fallback={<ShortFooterText />}>
          <FooterText text={footer} />
        </Suspense>
      </p>
    </footer>
  );
}
