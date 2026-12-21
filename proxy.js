import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/env";

// The "doorman": runs before every page (Next.js 16 renamed middleware.js to proxy.js).
// 1. Keeps the Supabase login cookie fresh.
// 2. Sends signed-out visitors to /login (remembering where they wanted to go).
// 3. Sends signed-in parents away from /login and /signup.
// The real data protection is Row Level Security in the database; this is the front door.

// Pages anyone may open without signing in.
const PUBLIC_PAGES = ["/login", "/signup", "/forgot-password", "/reset-password"];
// Pages a signed-in parent does not need.
const SIGNED_OUT_ONLY = ["/login", "/signup"];

function startsWithAny(pathname, paths) {
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function proxy(request) {
  const { url, publishableKey } = getSupabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
        // Stops CDNs from caching a response that carries a login cookie.
        Object.entries(headers ?? {}).forEach(([key, value]) =>
          response.headers.set(key, value)
        );
      },
    },
  });

  // Checks the login and refreshes the cookie if needed. Do not put code between
  // createServerClient and this call.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  const { pathname, search } = request.nextUrl;

  // API routes answer for themselves (e.g. 401), and /api/health stays public.
  // /auth/* handles the links in Supabase emails.
  const isPublic =
    pathname.startsWith("/api/") ||
    pathname.startsWith("/auth/") ||
    startsWithAny(pathname, PUBLIC_PAGES);

  if (!signedIn && !isPublic) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return redirectKeepingCookies(loginUrl, response);
  }

  if (signedIn && startsWithAny(pathname, SIGNED_OUT_ONLY)) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return redirectKeepingCookies(homeUrl, response);
  }

  return response;
}

// A redirect must carry over any refreshed login cookies, or the parent gets logged out.
function redirectKeepingCookies(target, from) {
  const redirect = NextResponse.redirect(target);
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  const cacheControl = from.headers.get("cache-control");
  if (cacheControl) redirect.headers.set("cache-control", cacheControl);
  return redirect;
}

export const config = {
  matcher: [
    // Everything except Next.js internals and static files (icons, images).
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
