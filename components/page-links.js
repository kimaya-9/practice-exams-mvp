import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { listAddress } from "@/lib/exam-view";
import { cn } from "@/lib/utils";

// "< Page 1 of 3 >" below the list. Nothing if there is only one page.
// texts: the "pages" part of lib/texts.
export function PageLinks({ page, pages, texts }) {
  if (pages === 1) return null;

  return (
    <nav aria-label={texts.label} className="flex items-center justify-center gap-3 text-sm">
      <Arrow icon={ChevronLeft} label={texts.previous} page={page - 1} isOff={page === 1} />
      <p>{texts.current.replace("{page}", page).replace("{pages}", pages)}</p>
      <Arrow icon={ChevronRight} label={texts.next} page={page + 1} isOff={page === pages} />
    </nav>
  );
}

function Arrow({ icon: Icon, label, page, isOff }) {
  const look = buttonVariants({ variant: "outline", size: "icon-lg" });
  if (isOff) {
    return (
      <span aria-hidden="true" className={cn(look, "pointer-events-none opacity-40")}>
        <Icon />
      </span>
    );
  }
  return (
    <Link href={listAddress(page)} aria-label={label} title={label} className={look}>
      <Icon aria-hidden="true" />
    </Link>
  );
}
