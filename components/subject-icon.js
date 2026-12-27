import { Atom, Calculator, FileText, FlaskConical, Globe, Landmark, Leaf, Music, Palette, ScrollText, TreePine, Volleyball } from "lucide-react";
import { subjectDesign } from "@/lib/subject-design";
import { cn } from "@/lib/utils";

const ICONS = {
  sport: Volleyball,
  math: Calculator,
  german: () => <Letters>Äß</Letters>,
  english: () => <Letters>Abc</Letters>,
  french: () => <Letters>Çé</Letters>,
  spanish: () => <Letters>Ññ</Letters>,
  italian: () => <Letters>Èò</Letters>,
  latin: ScrollText,
  biology: Leaf,
  chemistry: FlaskConical,
  physics: Atom,
  geography: Globe,
  history: Landmark,
  science: TreePine,
  music: Music,
  art: Palette,
  other: FileText,
};

// The picture of a subject. Tilts a little when the mouse is over the box around
// it ("group/exam"), unless the parent has switched off animations.
export function SubjectIcon({ subject, className }) {
  const { kind, tile } = subjectDesign(subject);
  const Icon = ICONS[kind];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-lg transition duration-200 motion-safe:group-hover/exam:scale-110 motion-safe:group-hover/exam:-rotate-6",
        tile,
        className
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}

// Languages show letters that are typical for them.
function Letters({ children }) {
  return (
    <span translate="no" className="text-sm leading-none font-bold tracking-tight">
      {children}
    </span>
  );
}
