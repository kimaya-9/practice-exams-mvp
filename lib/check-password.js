import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./supabase/env.js";

// Asks for the current password again, before changing it or deleting the account.
// Tries a sign-in on a separate connection without cookies, so the parent's own
// login is not touched, and ends that extra login again. Returns { error }.
export async function checkPassword(email, password) {
  const { url, publishableKey } = getSupabaseEnv();
  const supabase = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (!error) await supabase.auth.signOut({ scope: "local" });
  return { error };
}

export function isWrongPassword(error) {
  return error?.code === "invalid_credentials";
}
