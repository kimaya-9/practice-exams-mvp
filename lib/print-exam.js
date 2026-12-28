// Printing an exam. Spec: openspec/specs/exam-print/spec.md
import { classLabel, isExamId } from "./exam-view.js";

const EXAM = "id, school_class, subject, topics, language, status, version";

// supabase: the client of the signed-in parent, so Row Level Security applies.
// Returns { exam } or { problem }: "draft", "notFound" or "loadError". The
// questions of a draft are not even loaded, so they cannot be in the page.
export async function loadPrintExam(supabase, id, log = console.error) {
  if (!isExamId(id)) return { problem: "notFound" };
  const { data: exam, error } = await supabase
    .from("exams")
    .select(`${EXAM}, questions(number, question, answer)`)
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();
  if (exam) return { exam };

  // A draft, or no exam of this parent.
  const { data: draft, error: draftError } = error ? { error } : await supabase.from("exams").select("id").eq("id", id).maybeSingle();
  if (draftError) {
    log(`Print view: not loaded (code ${draftError.code || "none"})`);
    return { problem: "loadError" };
  }
  return { problem: draft ? "draft" : "notFound" };
}

// The names for saved PDFs, e.g. "PrepPilot - Class 5 - Mathematics - fractions -
// Version 2 - Answer sheet". texts: the "exam" part of lib/texts in the language
// of the exam. Sorted by name, all versions of an exam stand together.
export function pdfNames(exam, texts) {
  const { questionPaper, answerSheet } = texts.printing;
  const topics = shorten(fileText(exam.topics.join(", ")), 60);
  const start = ["PrepPilot", classLabel(exam.school_class, texts), shorten(fileText(exam.subject), 40), topics, `${texts.version} ${exam.version}`];
  const name = (sheet) => [...start, sheet].filter(Boolean).join(" - ");
  return { questions: name(questionPaper), answers: name(answerSheet) };
}

// Without the characters that Windows forbids in file names.
function fileText(text) {
  return text.replace(/[\\/:*?"<>|\p{Cc}]+/gu, " ").replace(/\s+/g, " ").trim();
}

// Whole words only, where possible.
function shorten(text, length) {
  if (text.length <= length) return text;
  return text.slice(0, length + 1).replace(/\s+\S*$/, "").slice(0, length).replace(/[\s,.]+$/, "");
}

// Ends the last print. A blocked print window never says that it was closed.
let endLast = () => {};

// Opens the print window with only one sheet: "questions" or "answers". The mark
// hides the other one on paper (components/print-sheets.js). Browsers suggest the
// title of the page as the name of a PDF, so it is "name" until the window closes.
export function printOnly(sheet, name, page = window) {
  endLast();
  const { document } = page;
  const { title, documentElement: element } = document;
  element.dataset.print = sheet;
  document.title = name;
  // Not right after print(): some browsers go on while the window is still open.
  endLast = () => {
    page.removeEventListener("afterprint", endLast);
    endLast = () => {};
    delete element.dataset.print;
    document.title = title;
  };
  page.addEventListener("afterprint", endLast);
  page.print();
}
