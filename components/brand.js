import Link from "next/link";
import { Logo } from "@/components/logo";

// Logo and name, as a link to "/": "My exams" for signed-in parents, the start
// page for everyone else.
export function Brand({ label }) {
  return (
    <Link href="/" aria-label={label} className="group flex items-center gap-2">
      <Logo className="size-11 transition-transform duration-300 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
      <span translate="no" className="text-2xl font-bold tracking-tight">
        <span className="text-primary">Prep</span>
        <span className="text-brand-orange">Pilot</span>
      </span>
    </Link>
  );
}
