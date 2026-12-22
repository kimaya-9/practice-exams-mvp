import { Suspense } from "react";
import Link from "next/link";
import { lang } from "next/root-params";
import { UserRound } from "lucide-react";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { NavLinks, NavLinksFallback } from "@/components/nav-links";
import { getTexts } from "@/lib/texts";

export async function SiteHeader() {
  const { header } = await getTexts();
  const navItems = [
    { href: "/", label: header.myExams },
    { href: "/exams/new", label: header.newExam },
  ];

  return (
    <header className="sticky top-0 z-10 border-b bg-background">
      {/* On phones the nav links get their own row below the logo. */}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-2 px-4 py-2 sm:h-18 sm:flex-nowrap sm:gap-x-6 sm:py-0">
        <Link href="/" aria-label={header.home} className="flex items-center gap-2">
          <Logo className="size-11" />
          <span className="text-2xl font-bold tracking-tight">
            <span className="text-primary">Prep</span>
            <span className="text-brand-orange">Pilot</span>
          </span>
        </Link>

        <nav
          aria-label={header.mainNav}
          className="order-last flex w-full items-center gap-1 pt-1 sm:order-none sm:w-auto sm:pt-0"
        >
          <Suspense fallback={<NavLinksFallback items={navItems} />}>
            <NavLinks items={navItems} />
          </Suspense>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <Link
            href="/account"
            className="flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground sm:px-3"
          >
            <UserRound className="size-4" aria-hidden="true" />
            {header.account}
          </Link>
          <LanguageSwitch current={await lang()} label={header.language} />
        </div>
      </div>
    </header>
  );
}
