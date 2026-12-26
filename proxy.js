import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { LANGUAGE_COOKIE, pickLanguage } from "@/lib/language";
import { LAST_USE_ADDRESS, LAST_USE_COOKIE, checkLastUse, hasLoginCookie, lastUseCookie } from "@/lib/last-use";
import { safeNext } from "@/lib/safe-next";

// The "doorman": runs before every page (Next.js 16 renamed middleware.js to proxy.js).
// 1. Keeps the Supabase login cookie fresh.
// 2. Sends signed-out visitors to /login (remembering where they wanted to go).
//    Only "/" is different: they see the start page there.
// 3. Sends signed-in parents away from /login (to the page they wanted) and /signup.
// 4. Signs parents out after 5 hours without use (lib/last-use.js).
// 5. Shows the page in the parent's language: /login stays the address, but
//    app/[lang]/ answers with /en/login or /de/login.
// The real data protection is Row Level Security in the database; this is the front door.

// Pages anyone may open without signing in.
const PASSWORD_PAGES = ["/forgot-password", "/reset-password"];
const PUBLIC_PAGES = ["/login", "/signup", ...PASSWORD_PAGES];
// Pages a signed-in parent does not need.
const SIGNED_OUT_ONLY = ["/login", "/signup"];
// The page signed-out visitors see at "/". Its own address is never shown.
const START_PAGE = "/welcome";

function startsWithAny(pathname, paths) {
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

// /login remembers the wanted page in "next"; every other page leads to "/".
function pageAfterLogin({ nextUrl }) {
  return nextUrl.pathname === "/login" ? safeNext(nextUrl.searchParams.get("next")) : "/";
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

  const { pathname, search } = request.nextUrl;
  // Signing out would also delete the code that a link in an email needs, so
  // /auth/confirm takes care of the time of the last use itself.
  const isEmailLink = pathname.startsWith("/auth/");
  const hadLogin = hasLoginCookie(request.cookies.getAll(), url);
  const lastUse = checkLastUse(request.cookies.get(LAST_USE_COOKIE)?.value);
  // Decided before the login is checked: if Supabase cannot be reached, that
  // check says "signed out" although the login still exists.
  const idle = hadLogin && !isEmailLink && lastUse === "idle";

  const isQuestion = pathname === LAST_USE_ADDRESS;
  // Typing on a page counts as use, although no page is opened.
  const isTyping = isQuestion && request.method === "POST";

  // Saving on a page (a server action) answers "signed out" itself. A redirect
  // would replace the page, and the parent would lose what they typed.
  const isSaving = request.method === "POST" && request.headers.has("next-action") && !startsWithAny(pathname, [...PUBLIC_PAGES, START_PAGE]);

  let signedIn = false;
  if (idle) {
    // Only on this device. Removes the cookies even if Supabase cannot be reached.
    await supabase.auth.signOut({ scope: "local" });
  } else if (isSaving) {
    // Asks Supabase, because the login may have been ended on another device. If
    // only the action noticed that, Next.js would build the page again without a
    // login, and the typed text would be gone.
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data?.user);
  } else {
    // Checks the login and refreshes the cookie if needed.
    const { data } = await supabase.auth.getClaims();
    signedIn = Boolean(data?.claims);
  }

  // Must come after the calls above, because they can replace the response.
  if (!isEmailLink) {
    if (idle || (!hadLogin && request.cookies.has(LAST_USE_COOKIE))) {
      // An old time would sign the parent out again right after signing in.
      request.cookies.delete(LAST_USE_COOKIE);
      response = keepCookies(NextResponse.next({ request }), response);
      response.cookies.delete(LAST_USE_COOKIE);
    } else if (signedIn && lastUse === "renew" && (!isQuestion || isTyping)) {
      response.cookies.set(lastUseCookie(request.nextUrl.protocol === "https:"));
    }
  }

  // A page left open asks whether the 5 hours are over. Asking is not using.
  if (isQuestion) {
    // Read again: Supabase may have ended the login during the check above.
    const hasLogin = hasLoginCookie(request.cookies.getAll(), url);
    const state = idle ? "idle" : hasLogin ? "signedIn" : "signedOut";
    return keepCookies(NextResponse.json({ state }), response);
  }

  // API routes answer for themselves (e.g. 401), and /api/health stays public.
  // /auth/* handles the links in Supabase emails. Neither has a language.
  if (pathname.startsWith("/api/") || isEmailLink) {
    return response;
  }

  // Explains the automatic sign-out, also at "/". Only the password pages open
  // directly, because a parent may come from a link in an email.
  if (idle && !isSaving && !startsWithAny(pathname, PASSWORD_PAGES)) {
    const isPublic = startsWithAny(pathname, [...SIGNED_OUT_ONLY, START_PAGE]);
    const wanted = isPublic ? pageAfterLogin(request) : `${pathname}${search}`;
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", wanted);
    loginUrl.searchParams.set("reason", "idle");
    return keepCookies(NextResponse.redirect(loginUrl), response);
  }

  const showStartPage = !signedIn && pathname === "/";

  if (!signedIn && !isSaving && !showStartPage && !startsWithAny(pathname, [...PUBLIC_PAGES, START_PAGE])) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return keepCookies(NextResponse.redirect(loginUrl), response);
  }

  if (startsWithAny(pathname, [START_PAGE]) || (signedIn && startsWithAny(pathname, SIGNED_OUT_ONLY))) {
    // From /login to the wanted page: the parent may have signed in in another tab.
    return keepCookies(NextResponse.redirect(new URL(pageAfterLogin(request), request.nextUrl)), response);
  }

  const language = pickLanguage(
    request.cookies.get(LANGUAGE_COOKIE)?.value,
    request.headers.get("accept-language")
  );
  const page = showStartPage ? START_PAGE : pathname;
  const pageUrl = request.nextUrl.clone();
  pageUrl.pathname = `/${language}${page === "/" ? "" : page}`;
  response = keepCookies(NextResponse.rewrite(pageUrl, { request }), response);
  // The browser deletes the login ("set-cookie"), but Next.js must not hear of it:
  // through this header it would build the page again after the action, without a
  // login, and the typed text would be gone.
  if (isSaving && !signedIn) response.headers.delete("x-middleware-set-cookie");
  return response;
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
