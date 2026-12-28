import { checkPassword } from "@/lib/check-password";
import { deleteAccount } from "@/lib/delete-account";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

// Deletes the account of the signed-in parent with all exams.
// Spec: openspec/specs/account-deletion/spec.md
export async function POST(request) {
  return deleteAccount(request, await createClient(), { admin: createAdminClient(), checkPassword });
}
