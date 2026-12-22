import { Logo } from "@/components/logo";

// Shown while there are no exams: the pencil-plane on its way to an empty test.
export function EmptyExams({ children }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
      <div className="relative h-28 w-56" aria-hidden="true">
        <svg viewBox="0 0 224 112" className="size-full">
          <g transform="rotate(-6 52 60)">
            <rect x="18" y="18" width="66" height="84" rx="6" fill="var(--card)" stroke="var(--border)" strokeWidth="2" />
            <path d="M30 36h42M30 50h34M30 64h40M30 78h24" stroke="var(--border)" strokeWidth="4" strokeLinecap="round" />
          </g>
          <path d="M92 84c26 14 50 2 74-32" fill="none" stroke="var(--brand-orange)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 8" />
        </svg>
        <Logo className="scene-note absolute top-1 right-1 size-16" />
      </div>
      <p className="text-muted-foreground">{children}</p>
    </div>
  );
}
