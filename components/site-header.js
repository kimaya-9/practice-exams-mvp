import { Suspense } from "react";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { Logo } from "@/components/logo";
import { NavLinks, NavLinksFallback } from "@/components/nav-links";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background">
      <div className="mx-auto flex h-18 max-w-5xl items-center gap-6 px-4">
        <Link
          href="/"
          aria-label="PrepPilot – go to My exams"
          className="flex items-center gap-2"
        >
          <Logo className="size-11" />
          <span className="text-2xl font-bold tracking-tight">
            <span className="text-primary">Prep</span>
            <span className="text-brand-orange">Pilot</span>
          </span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1">
          <Suspense fallback={<NavLinksFallback />}>
            <NavLinks />
          </Suspense>
        </nav>

        <Link
          href="/account"
          className="ml-auto flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          <UserRound className="size-4" aria-hidden="true" />
          Account
        </Link>
      </div>
    </header>
  );
}
