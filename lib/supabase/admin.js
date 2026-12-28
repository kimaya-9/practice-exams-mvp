import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

// Supabase client with the secret key. It skips Row Level Security and can delete
// any user, so only /api/delete-account may use it. "server-only" makes the build
// fail if code for the browser ever imports this file.
// Returns null if the key is not set.
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) return null;
  return createClient(getSupabaseEnv().url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
