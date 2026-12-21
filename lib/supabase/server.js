import { io } from "next/cache";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

// Supabase client for server code (server components, server actions, route handlers).
// Create a new one for every request; never share it between requests.
export async function createClient() {
  // Supabase checks the clock (Date.now) to see if the login has expired.
  // io() tells Next.js this must run per request, not while prerendering pages.
  await io();
  const { url, publishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server components cannot set cookies. That is fine:
          // proxy.js refreshes the session cookie on every request.
        }
      },
    },
  });
}
