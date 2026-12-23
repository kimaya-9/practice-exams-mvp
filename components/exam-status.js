import { cn } from "@/lib/utils";

// The badge "Draft" or "Approved".
export function ExamStatus({ status, texts }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium",
        status === "approved" ? "bg-primary/10 text-ink" : "bg-accent text-accent-foreground"
      )}
    >
      {texts.statuses[status]}
    </span>
  );
}
