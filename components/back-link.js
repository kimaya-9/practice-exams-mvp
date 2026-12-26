import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

// "← Back to My exams": the first thing on every page below another one.
export function BackLink({ href, className, children }) {
  return (
    <Link
      href={href}
      className={cn(
        "group/back inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <ArrowLeft aria-hidden="true" className="size-4 transition-transform motion-safe:group-hover/back:-translate-x-0.5" />
      {children}
    </Link>
  );
}
