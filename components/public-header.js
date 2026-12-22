import Link from "next/link";
import { lang } from "next/root-params";
import { Brand } from "@/components/brand";
import { LanguageSwitch } from "@/components/language-switch";
import { getTexts } from "@/lib/texts";

// Header for signed-out visitors: no links to pages that need an account.
export async function PublicHeader() {
  const { header } = await getTexts();

  return (
    <header className="sticky top-0 z-10 border-b bg-background">
      <div className="mx-auto flex h-18 max-w-5xl items-center gap-x-2 px-4">
        <Brand label={header.start} />
        <p className="mx-auto hidden text-sm text-muted-foreground md:block">{header.tagline}</p>
        <div className="ml-auto flex items-center gap-1 sm:gap-3 md:ml-0">
          <Link
            href="/login"
            className="rounded-md px-2 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground sm:px-3"
          >
            {header.signIn}
          </Link>
          <LanguageSwitch current={await lang()} label={header.language} />
        </div>
      </div>
    </header>
  );
}
