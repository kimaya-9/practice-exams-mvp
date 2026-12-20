"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/", label: "My exams" },
  { href: "/exams/new", label: "New exam" },
];

function NavLink({ href, label, active }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      {label}
    </Link>
  );
}

// Highlights the link of the page that is open right now.
export function NavLinks() {
  const pathname = usePathname();
  return NAV_ITEMS.map((item) => (
    <NavLink key={item.href} {...item} active={pathname === item.href} />
  ));
}

// Shown while the current page is not known yet (Cache Components prerender):
// the same links, none highlighted.
export function NavLinksFallback() {
  return NAV_ITEMS.map((item) => (
    <NavLink key={item.href} {...item} active={false} />
  ));
}
