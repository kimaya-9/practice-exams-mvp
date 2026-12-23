// Everything behind /api/generate, so it can be tested without a real database.
import { QuestionsError, generateQuestions } from "./ai.js";
import { checkExamRequest } from "./exam.js";

const STATUS = { signedOut: 401, invalid: 400, unavailable: 503, tryAgain: 500 };

// supabase: the client of the signed-in parent, so Row Level Security applies.
// mode and log can be replaced in tests.
export async function createExam(request, supabase, { mode, log = console.error } = {}) {
  const { data } = await supabase.auth.getUser();
  if (!data?.user) return refuse("signedOut");

  const { exam, errors } = checkExamRequest(await readJson(request));
  if (!exam) return refuse("invalid", { fields: errors });

  let questions;
  try {
    questions = await generateQuestions(exam, mode);
  } catch (error) {
    // Only a fixed word: other errors could contain the parent's text.
    const code = error instanceof QuestionsError ? error.code : "unknown";
    log(`Create exam: no questions (${code})`);
    return refuse(code === "unavailable" ? "unavailable" : "tryAgain");
  }

  const id = await saveExam(supabase, data.user.id, exam, questions, log);
  return id ? Response.json({ id }, { status: 201 }) : refuse("tryAgain");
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

// Returns the id of the new exam, or null. An exam never stays without questions.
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
      version: 1,
    })
    .select("id")
    .single();
  if (error) {
    log(`Create exam: exam not saved (code ${error.code || "none"})`);
    return null;
  }

  const rows = questions.map((item, index) => ({ exam_id: data.id, number: index + 1, ...item }));
  const { error: questionsError } = await supabase.from("questions").insert(rows);
  if (!questionsError) return data.id;

  log(`Create exam: questions not saved (code ${questionsError.code || "none"}), exam ${data.id}`);
  const { error: undoError } = await supabase.from("exams").delete().eq("id", data.id);
  if (undoError) log(`Create exam: exam ${data.id} stays without questions (code ${undoError.code || "none"})`);
  return null;
}
