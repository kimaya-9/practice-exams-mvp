// Everything behind /api/generate, so it can be tested without a real database.
import { QuestionsError, generateQuestions } from "./ai.js";
import { checkExamRequest } from "./exam.js";
import { isExamId } from "./exam-view.js";

const STATUS = { signedOut: 401, invalid: 400, notFound: 404, unavailable: 503, tryAgain: 500 };
const ALREADY_EXISTS = "23505"; // Postgres: a unique value is taken.

// supabase: the client of the signed-in parent, so Row Level Security applies.
// mode and log can be replaced in tests.
export async function createExam(request, supabase, { mode, log = console.error } = {}) {
  const { data } = await supabase.auth.getUser();
  if (!data?.user) return refuse("signedOut");

  const input = await readJson(request);
  const { exam, error, fields } = input?.versionOf
    ? await nextVersion(supabase, input.versionOf, log)
    : checkNewExam(input);
  if (!exam) return refuse(error, { fields });

  let result = await fillExam(supabase, data.user.id, exam, mode, log);
  if (result.taken) {
    // Another device was faster and has this number now. The next number needs
    // its own questions, or two versions would be the same.
    const next = await nextVersion(supabase, input.versionOf, log);
    if (next.exam) result = await fillExam(supabase, data.user.id, next.exam, mode, log);
  }
  return result.id ? Response.json({ id: result.id }, { status: 201 }) : refuse(result.error ?? "tryAgain");
}

// Creates the questions and saves them with the exam. Returns { error } if there
// are no questions, otherwise the same as saveExam().
async function fillExam(supabase, ownerId, exam, mode, log) {
  let questions;
  try {
    questions = await generateQuestions(exam, mode);
  } catch (error) {
    // Only a fixed word: other errors could contain the parent's text.
    const code = error instanceof QuestionsError ? error.code : "unknown";
    log(`Create exam: no questions (${code})`);
    return { error: code === "unavailable" ? "unavailable" : "tryAgain" };
  }
  return saveExam(supabase, ownerId, exam, questions, log);
}

function refuse(error, details) {
  return Response.json({ error, ...details }, { status: STATUS[error] });
}

// Only accepts JSON: other websites cannot send that on a parent's behalf.
async function readJson(request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function checkNewExam(input) {
  const { exam, errors } = checkExamRequest(input);
  return exam ? { exam: { ...exam, version: 1 } } : { error: "invalid", fields: errors };
}

// The settings come from the database, not from the browser. Someone else's exam
// looks exactly like one that does not exist.
async function nextVersion(supabase, id, log) {
  if (!isExamId(id)) return { error: "notFound" };
  const { data, error } = await supabase
    .from("exams")
    .select("series_id, school_class, subject, topics, difficulty, num_questions, language")
    .eq("id", id)
    .maybeSingle();
  if (!error && !data) return { error: "notFound" };
  const newest = error
    ? { error }
    : await supabase.from("exams").select("version").eq("series_id", data.series_id).order("version", { ascending: false }).limit(1);
  if (newest.error || newest.data.length === 0) {
    log(`Create exam: earlier versions not loaded (code ${newest.error?.code || "none"})`);
    return { error: "tryAgain" };
  }
  return {
    exam: {
      schoolClass: data.school_class,
      subject: data.subject,
      topics: data.topics,
      difficulty: data.difficulty,
      numQuestions: data.num_questions,
      language: data.language,
      version: newest.data[0].version + 1,
      seriesId: data.series_id,
    },
  };
}

// Returns { id }, or { taken: true } if the version number exists already, or {}.
// An exam never stays without questions.
async function saveExam(supabase, ownerId, exam, questions, log) {
  const { data, error } = await supabase
    .from("exams")
    .insert({
      owner_id: ownerId,
      school_class: exam.schoolClass,
      subject: exam.subject,
      topics: exam.topics,
      difficulty: exam.difficulty,
      num_questions: exam.numQuestions,
      language: exam.language,
      status: "draft",
      version: exam.version,
      // Without it, the database starts a new series.
      ...(exam.seriesId && { series_id: exam.seriesId }),
    })
    .select("id")
    .single();
  if (error) {
    log(`Create exam: exam not saved (code ${error.code || "none"})`);
    return { taken: error.code === ALREADY_EXISTS };
  }

  const rows = questions.map((item, index) => ({ exam_id: data.id, number: index + 1, ...item }));
  const { error: questionsError } = await supabase.from("questions").insert(rows);
  if (!questionsError) return { id: data.id };

  log(`Create exam: questions not saved (code ${questionsError.code || "none"}), exam ${data.id}`);
  const { error: undoError } = await supabase.from("exams").delete().eq("id", data.id);
  if (undoError) log(`Create exam: exam ${data.id} stays without questions (code ${undoError.code || "none"})`);
  return {};
}
