import { NextResponse } from "next/server";
import { LAST_USE_COOKIE } from "@/lib/last-use";
import { createClient } from "@/lib/supabase/server";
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

  if (code) {
    ({ error } = await supabase.auth.exchangeCodeForSession(code));
  } else if (tokenHash && type) {
    ({ error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type }));
  }

  if (error) {
    // Expired, already used, or opened in a different browser.
    return NextResponse.redirect(`${origin}/reset-password?error=link`);
  }

  // The link is a new login, so an old time of last use no longer counts. After
  // an invalid link it stays: the link must not extend an old login.
  const response = NextResponse.redirect(`${origin}${next}`);
  response.cookies.delete(LAST_USE_COOKIE);
  return response;
}
