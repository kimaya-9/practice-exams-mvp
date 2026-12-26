// Saves changed questions, approves and deletes exams. Separate from the server actions,
// so it can be tested without a real database.
// supabase: the client of the signed-in parent, so Row Level Security applies.
// All return { ok: true } or { error }; error is a word in the texts.
import { checkEdits } from "./exam-edit.js";
import { isExamId } from "./exam-view.js";

// On mistakes in the input: { error: "invalid", fields }.
export async function saveEdits(supabase, id, input, log = console.error) {
  const { exam, error } = await loadExam(supabase, id, log);
  if (error) return { error };

  const { changes, errors } = checkEdits(exam.questions, input);
  if (!errors) return { error: "tryAgain" };
  if (!changes) return { error: "invalid", fields: errors };
  if (changes.length === 0) return { ok: true };

  // The database wants whole rows, so a text that was not changed is added as it
  // is stored now: it may have been corrected in another tab meanwhile.
  const stored = new Map(exam.questions.map(({ number, question, answer }) => [number, { question, answer }]));
  const rows = changes.map((change) => ({ exam_id: id, ...stored.get(change.number), ...change }));
  // One command, so all changes are saved or none. The database then sets an
  // approved exam back to draft (supabase/schema.sql).
  const { error: saveError } = await supabase.from("questions").upsert(rows, { onConflict: "exam_id,number" });
  return saveError ? failed("not saved", saveError, log) : { ok: true };
}

// seen: the questions as the parent's page showed them. If they were changed
// meanwhile, e.g. in another tab, the parent has to look at them first.
export async function approveExam(supabase, id, seen, log = console.error) {
  const { exam, error } = await loadExam(supabase, id, log);
  if (error) return { error };
  if (exam.questions.length !== exam.num_questions) return { error: "incomplete" };
  const isSame = seen?.length === exam.questions.length && checkEdits(exam.questions, seen).changes?.length === 0;
  if (!isSame) return { error: "changed" };

  const { data, error: saveError } = await supabase.from("exams").update({ status: "approved" }).eq("id", id).select("id");
  if (saveError) return failed("not approved", saveError, log);
  // Nothing was updated: the exam was deleted meanwhile.
  return data.length === 1 ? { ok: true } : { error: "notFound" };
}

// Deletes one version; the database deletes its questions with it. An exam that is
// already gone counts as deleted. Someone else's exam stays: the database does
// not even find it.
export async function deleteExam(supabase, id, log = console.error) {
  const { data: login } = await supabase.auth.getUser();
  if (!login?.user) return { error: "signedOut" };
  if (!isExamId(id)) return { error: "tryAgain" };

  const { error } = await supabase.from("exams").delete().eq("id", id);
  return error ? failed("not deleted", error, log) : { ok: true };
}

async function loadExam(supabase, id, log) {
  const { data: login } = await supabase.auth.getUser();
  if (!login?.user) return { error: "signedOut" };
  if (!isExamId(id)) return { error: "notFound" };

  const { data: exam, error } = await supabase
    .from("exams")
    .select("num_questions, questions(number, question, answer)")
    .eq("id", id)
    .maybeSingle();
  if (error) return failed("not loaded", error, log);
  // Someone else's exam looks exactly like one that does not exist.
  return exam ? { exam } : { error: "notFound" };
}

// Only the code: the message could contain the parent's text.
function failed(what, error, log) {
  log(`Change exam: ${what} (code ${error.code || "none"})`);
  return { error: "tryAgain" };
}
