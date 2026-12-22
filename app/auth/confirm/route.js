import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { RESET_COOKIE, RESET_COOKIE_OPTIONS } from "@/lib/reset-link";
import { safeNext } from "@/lib/safe-next";

// The link in Supabase emails (e.g. "reset your password") lands here.
// We swap the one-time code from the link for a login session, then
// continue to "next" (e.g. /reset-password).
// Supabase sends either ?code=… (default email template) or
// ?token_hash=…&type=… (custom template); both are handled.
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = safeNext(searchParams.get("next"));

  const supabase = await createClient();
  let error = new Error("missing code");
  let data = null;

  if (code) {
    ({ data, error } = await supabase.auth.exchangeCodeForSession(code));
  } else if (tokenHash && type) {
    ({ data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
  }

  if (error) {
    // Expired, already used, or opened in a different browser.
    return NextResponse.redirect(`${origin}/reset-password?error=link`);
  }

  if (next === "/reset-password" && data?.user) {
    (await cookies()).set(RESET_COOKIE, data.user.id, RESET_COOKIE_OPTIONS);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
