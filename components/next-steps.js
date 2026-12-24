import { ClipboardList, Printer, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";

const ICONS = { create: ClipboardList, check: ShieldCheck, print: Printer };

// What happens after "Create exam". steps: { create, check, print }, each with
// title and text. Side by side; stacked on phones.
export function NextSteps({ title, steps }) {
  return (
    <section className="space-y-5 rounded-xl bg-start-soft p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
        <Logo className="size-9 shrink-0" />
      </div>
      <ol className="grid gap-5 sm:grid-cols-3">
        {Object.entries(ICONS).map(([name, Icon]) => (
          <li key={name} className="flex gap-3 sm:flex-col lg:flex-row">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-card text-primary shadow-sm">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <span className="min-w-0 space-y-0.5">
              <span className="block font-medium">{steps[name].title}</span>
              <span className="block text-sm text-muted-foreground">{steps[name].text}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
