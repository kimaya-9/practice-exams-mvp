import { CircleCheck } from "lucide-react";

// The big message after an exam was created or approved.
export function ExamNotice({ title, text }) {
  return (
    <div
      role="status"
      className="flex items-center gap-4 rounded-xl border-2 border-primary bg-primary/10 px-4 py-1 shadow-sm"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
        <CircleCheck aria-hidden="true" className="size-6" />
      </span>
      <div className="min-w-0">
        <p className="text-lg font-semibold text-ink">{title}</p>
        <p className="text-sm">{text}</p>
      </div>
    </div>
  );
}
