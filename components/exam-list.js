import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { DeleteExam } from "@/components/delete-exam";
import { ExamStatus } from "@/components/exam-status";
import { SubjectIcon } from "@/components/subject-icon";
import { classLabel, dateLabel, examAddress, versionName } from "@/lib/exam-view";
import { subjectDesign } from "@/lib/subject-design";
import { cn } from "@/lib/utils";

// One box per exam, below each other, with its versions in order.
// groups: the result of groupVersions(). texts: the "exam" part of lib/texts.
export function ExamList({ groups, texts }) {
  return (
    <ul className="grid gap-2">
      {groups.map((versions) => (
        <li
          key={versions[0].series_id}
          className="group/exam relative grid gap-x-6 gap-y-1 rounded-xl border bg-card py-2 pr-3 pl-4 shadow-sm transition-shadow hover:shadow-md md:grid-cols-[1fr_26rem] md:items-center"
        >
          <span aria-hidden="true" className={cn("absolute inset-y-2 left-0 w-1 rounded-r-full", subjectDesign(versions[0].subject).edge)} />
          <div className="flex min-w-0 items-center gap-3">
            <SubjectIcon subject={versions[0].subject} />
            <div className="min-w-0">
              <h3 className="text-[0.9375rem] leading-snug font-semibold wrap-anywhere text-ink">
                {classLabel(versions[0].school_class, texts)} · {versions[0].subject}
              </h3>
              <p translate="no" className="text-sm wrap-anywhere text-muted-foreground">{versions[0].topics.join(", ")}</p>
            </div>
          </div>
          <ul className="divide-y">
            {versions.map((exam) => (
              <li key={exam.id} className="flex items-center gap-1">
                <Link
                  href={examAddress(exam.id)}
                  className={cn(
                    "group/version grid flex-1 grid-cols-[1fr_auto_1rem] items-center gap-x-3 rounded-md px-2 py-1 text-sm outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 sm:grid-cols-[1fr_6.5rem_7rem_1rem]",
                    // With one version, the whole box can be clicked.
                    versions.length === 1 && "hover:bg-transparent after:absolute after:inset-0 after:rounded-xl"
                  )}
                >
                  <span className="font-medium">
                    {texts.version} {exam.version}
                  </span>
                  <span className="hidden text-muted-foreground sm:block">{dateLabel(exam.created_at, texts)}</span>
                  <span className="justify-self-start">
                    <ExamStatus status={exam.status} texts={texts} />
                  </span>
                  <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground transition group-hover/version:text-primary motion-safe:group-hover/version:translate-x-0.5" />
                </Link>
                <DeleteExam
                  id={exam.id}
                  name={versionName(exam, texts)}
                  topics={exam.topics.join(", ")}
                  texts={texts.deleting}
                  signInText={texts.approving.signIn}
                />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
