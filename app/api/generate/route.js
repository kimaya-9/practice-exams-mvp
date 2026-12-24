import { createExam } from "@/lib/create-exam";
import { createClient } from "@/lib/supabase/server";

// Creates a practice exam for the signed-in parent.
// Spec: openspec/specs/exam-generation/spec.md
export async function POST(request) {
  return createExam(request, await createClient());
}
