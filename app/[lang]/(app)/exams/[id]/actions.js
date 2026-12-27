"use server";

import { revalidatePath } from "next/cache";
import { approveExam, deleteExam, saveEdits } from "@/lib/change-exam";
import { createClient } from "@/lib/supabase/server";

// Server actions behind the buttons on the page of an exam and in "My exams".

export async function saveQuestions(id, questions) {
  return refreshed(await saveEdits(await createClient(), id, questions));
}

export async function approve(id, seen) {
  return refreshed(await approveExam(await createClient(), id, seen));
}

export async function remove(id) {
  return refreshed(await deleteExam(await createClient(), id));
}

// Other pages show the exam and its status too.
function refreshed(result) {
  if (result.ok) revalidatePath("/", "layout");
  return result;
}
