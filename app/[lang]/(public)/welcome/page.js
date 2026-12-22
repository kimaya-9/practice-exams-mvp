import { Check, CircleCheck, ClipboardList, Heart, PencilLine, Printer, ShieldCheck, Sparkles } from "lucide-react";
import { DeskScene } from "@/components/desk-scene";
import { DrawingStage } from "@/components/drawing-stage";
import { Logo } from "@/components/logo";
import { StartButton, StartCard, StartProvider } from "@/components/start-card";
import { getTexts } from "@/lib/texts";

// The start page. proxy.js shows it to signed-out visitors at "/".
// Spec: openspec/specs/start-page/spec.md
export default async function StartPage() {
  const { start, login, signup, passwordField } = await getTexts();

  return (
    <StartProvider>
      <div className="space-y-20 pb-10 sm:space-y-28">
        <section className="grid items-center gap-10 md:grid-cols-2 md:gap-8">
          <div className="space-y-6">
            <Kicker icon={Heart}>{start.kicker}</Kicker>
            <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance text-ink lg:text-5xl lg:leading-tight">
              {start.title} <Underlined>{start.titleHighlight}</Underlined>
            </h1>
            <p className="max-w-md leading-7 text-muted-foreground">{start.description}</p>
            <StartButton>{start.startButton}</StartButton>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
              <Point>{start.inCharge}</Point>
              <Point>{start.onPaper}</Point>
            </ul>
          </div>

          <DrawingStage pauseLabel={start.pause} continueLabel={start.continue}>
            <DeskScene label={start.drawing} />
            <Logo className="scene-plane absolute top-[2%] right-[2%] size-14 sm:size-16" />
            <p className="scene-note absolute top-0 left-0 flex sm:left-[24%] md:left-0 lg:left-[24%] items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs text-ink shadow-md">
              <Sparkles className="size-4 text-brand-orange" aria-hidden="true" />
              {start.noteTop}
            </p>
            <div className="scene-note scene-note-late absolute right-0 bottom-7 space-y-1.5 rounded-lg border bg-card p-2 text-xs shadow-md sm:space-y-2 sm:p-4 md:bottom-12 lg:bottom-8">
              <p className="flex items-center gap-2 font-bold text-ink sm:text-sm">
                <ClipboardList className="size-4" aria-hidden="true" />
                {start.noteTitle}
              </p>
              <span className="block h-1 w-full rounded bg-muted" />
              <p className="flex items-center gap-2 font-medium text-ink">
                <CircleCheck className="size-4 text-primary" aria-hidden="true" />
                {start.noteChecked}
              </p>
            </div>
            <p className="px-10 text-xs text-muted-foreground italic sm:text-sm">{start.caption}</p>
          </DrawingStage>
        </section>

        <section className="space-y-8">
          <div className="reveal space-y-2 text-center">
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">{start.stepsKicker}</p>
            <h2 className="text-2xl font-bold tracking-tight text-balance text-ink sm:text-3xl">{start.stepsTitle}</h2>
          </div>
          <ol className="grid gap-5 md:grid-cols-3">
            <Step number="1" icon={ClipboardList} title={start.step1Title} text={start.step1Text} />
            <Step number="2" icon={ShieldCheck} title={start.step2Title} text={start.step2Text} />
            <Step number="3" icon={Printer} title={start.step3Title} text={start.step3Text} />
          </ol>
        </section>

        <section className="grid items-center gap-10 md:grid-cols-2">
          <div className="reveal space-y-5">
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">{start.roleKicker}</p>
            <h2 className="text-3xl leading-tight font-bold tracking-tight text-ink">
              {start.roleTitle}
              <br />
              {start.roleTitleSecond}
            </h2>
            <p className="max-w-md leading-7 text-muted-foreground">{start.roleText}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ink">
              <Role icon={Sparkles}>{start.aiGenerates}</Role>
              <Role icon={ShieldCheck}>{start.parentsApprove}</Role>
              <Role icon={PencilLine}>{start.childrenPractise}</Role>
            </ul>
          </div>
          <StartCard start={start} login={login} signup={signup} passwordField={passwordField} />
        </section>
      </div>
    </StartProvider>
  );
}

function Kicker({ icon: Icon, children }) {
  return (
    <p className="flex items-center gap-3 text-xs font-semibold tracking-widest text-ink uppercase">
      <Icon className="size-4 shrink-0 text-brand-orange" aria-hidden="true" />
      {children}
    </p>
  );
}

// Text with an orange pencil line below it that draws itself.
function Underlined({ children }) {
  return (
    <span className="relative block w-fit pb-2">
      <svg viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden="true" className="absolute bottom-0 left-0 h-3 w-full">
        <path className="underline-draw" pathLength="1" d="M3 8C70 3 200 2 297 6" fill="none" stroke="var(--brand-orange)" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

function Point({ children }) {
  return (
    <li className="flex items-center gap-1.5">
      <Check className="size-4 text-primary" aria-hidden="true" />
      {children}
    </li>
  );
}

function Role({ icon: Icon, children }) {
  return (
    <li className="flex items-center gap-2">
      <Icon className="size-4 text-brand-orange" aria-hidden="true" />
      {children}
    </li>
  );
}

function Step({ number, icon: Icon, title, text }) {
  return (
    <li className="reveal">
      <div className="lift h-full space-y-3 rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <span className="flex size-12 items-center justify-center rounded-xl bg-start-soft text-ink">
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <span aria-hidden="true" className="text-xl font-bold text-ink/20">
            0{number}
          </span>
        </div>
        <h3 className="text-lg font-bold text-ink">{title}</h3>
        <p className="text-sm leading-6 text-muted-foreground">{text}</p>
      </div>
    </li>
  );
}
