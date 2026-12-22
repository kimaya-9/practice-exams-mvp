import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { LANGUAGE_COOKIE, pickLanguage } from "@/lib/language";

// The "doorman": runs before every page (Next.js 16 renamed middleware.js to proxy.js).
// 1. Keeps the Supabase login cookie fresh.
// 2. Sends signed-out visitors to /login (remembering where they wanted to go).
//    Only "/" is different: they see the start page there.
// 3. Sends signed-in parents away from /login and /signup.
// 4. Shows the page in the parent's language: /login stays the address, but
//    app/[lang]/ answers with /en/login or /de/login.
// The real data protection is Row Level Security in the database; this is the front door.

// Pages anyone may open without signing in.
const PUBLIC_PAGES = ["/login", "/signup", "/forgot-password", "/reset-password"];
// Pages a signed-in parent does not need.
const SIGNED_OUT_ONLY = ["/login", "/signup"];
// The page signed-out visitors see at "/". Its own address is never shown.
const START_PAGE = "/welcome";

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
  // /auth/* handles the links in Supabase emails. Neither has a language.
  if (pathname.startsWith("/api/") || pathname.startsWith("/auth/")) {
    return response;
  }

  const showStartPage = !signedIn && pathname === "/";

  if (!signedIn && !showStartPage && !startsWithAny(pathname, [...PUBLIC_PAGES, START_PAGE])) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return keepCookies(NextResponse.redirect(loginUrl), response);
  }

  if (startsWithAny(pathname, [START_PAGE]) || (signedIn && startsWithAny(pathname, SIGNED_OUT_ONLY))) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return keepCookies(NextResponse.redirect(homeUrl), response);
  }

  const language = pickLanguage(
    request.cookies.get(LANGUAGE_COOKIE)?.value,
    request.headers.get("accept-language")
  );
  const page = showStartPage ? START_PAGE : pathname;
  const pageUrl = request.nextUrl.clone();
  pageUrl.pathname = `/${language}${page === "/" ? "" : page}`;
  return keepCookies(NextResponse.rewrite(pageUrl, { request }), response);
}

// A new response must carry over any refreshed login cookies, or the parent gets
// logged out, and the headers that stop CDNs from caching those cookies.
function keepCookies(to, from) {
  from.cookies.getAll().forEach((cookie) => to.cookies.set(cookie));
  for (const name of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(name);
    if (value) to.headers.set(name, value);
  }
  return to;
}

export const config = {
  matcher: [
    // Everything except Next.js internals and static files (icons, images).
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
