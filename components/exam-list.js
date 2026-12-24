import Link from "next/link";
import { ExamStatus } from "@/components/exam-status";
import { classLabel, dateLabel, examAddress } from "@/lib/exam-view";

// texts: the "exam" part of lib/texts.
export function ExamList({ exams, texts }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {exams.map((exam) => (
        <li key={exam.id} className="min-w-0">
          <Link
            href={examAddress(exam.id)}
            className="flex h-full flex-col gap-3 rounded-xl border bg-card p-5 shadow-sm transition-shadow outline-none hover:shadow-md focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="min-w-0 font-semibold wrap-anywhere">
                {classLabel(exam.school_class, texts)} · {exam.subject}
              </span>
              <ExamStatus status={exam.status} texts={texts} />
            </span>
            <span translate="no" className="wrap-anywhere">{exam.topics.join(", ")}</span>
            <span className="mt-auto text-sm text-muted-foreground">
              {texts.version} {exam.version} · {texts.created} {dateLabel(exam.created_at, texts)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
