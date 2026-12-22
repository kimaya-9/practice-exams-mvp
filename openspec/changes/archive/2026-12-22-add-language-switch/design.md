# Design

## Context

All texts are written directly in the pages, forms and server actions. Pages are prerendered (`cacheComponents: true`), and `proxy.js` runs before every page to check the login. Reading a cookie in the root layout would stop prerendering for the whole app and break the build of the "not found" page, so the usual "read the language cookie in the layout" does not fit. The approach below was tried in a small throwaway app with the same Next.js version.

## Goals / Non-Goals

**Goals:**
- Right language in the first HTML: no flash of the wrong language, correct `<html lang>` and tab title.
- Pages stay prerendered, once per language.
- Adding a text later is easy, and forgetting a translation is noticed.

**Non-Goals:**
- More languages, language-specific addresses, date or number formats (nothing shows them yet).
- Translating the Supabase emails. They have one template for everyone.

## Decisions

**1. `app/[lang]/` inside, normal addresses outside.** The pages move into `app/[lang]/`. `proxy.js` picks the language and rewrites `/login` internally to `/de/login`; the browser still shows `/login`. Next.js prerenders each page once per language, and server components read it with `lang()` from `next/root-params`. *Alternatives:* visible `/de/…` addresses would change every link, the login redirect and the reset link allowed in Supabase; translating in the browser would show the wrong language first.

**2. The proxy checks the login first, on the normal address, and rewrites last.** The rules for public and protected pages stay as they are. Redirects use normal addresses. The rewritten response must carry over refreshed login cookies and the no-cache header, as redirects already do. `/api/*` and `/auth/*` are not rewritten.

**3. Choosing the language is one small function.** `pickLanguage(cookie, acceptLanguage)` in `lib/language.js`: a valid cookie wins, then the browser's most preferred language (German → "de"), else "en". Proxy and server actions both use it, so page and error message always match. No library for two languages.

**4. Texts in `lib/texts/en.js` and `lib/texts/de.js`.** Same structure in both, grouped by page. Server components pass client components only the texts they need. The minimum password length comes from one shared constant (`lib/password.js`), so texts, forms and server checks cannot drift apart. A test compares the keys of both files.

**5. Switching reloads the page.** The switch calls a server action that stores the cookie (`lang`, one year, `SameSite=Lax`), then reloads. In the test, updating without a reload left the open page in the old language, because its address does not change. Text typed into a form may be lost, which is acceptable for such a rare click.

**6. The highlighted nav link ignores the language part.** On the first load `usePathname()` can return `/de/login`, so the nav removes a leading `/en` or `/de` before comparing.

**7. German wording: "Sie", and "Test" for exam.** Polite and usual between an app and parents. "Test" is short enough for the header on a phone: "Meine Tests", "Neuer Test". The owner reviews all German texts before the merge.

**8. On narrow screens the nav links move to a second row** below the logo, account link and language switch. No menu button, so everything stays one click away.

## Risks / Trade-offs

- [Moving all pages could break sign-in, reset or redirects] → Move first with no text changes, and re-check every sign-in flow before translating.
- [The login cookie gets lost in the rewrite and parents are signed out] → Cookies are copied in one helper used for redirects and rewrites; checked with a signed-in reload and navigation.
- [A page in the wrong language from a shared cache] → The language is part of the internal address, so each language has its own cached page. Checked on the Preview with both languages.
- [Next.js 404 pages are built in the browser on the first load] → Status 404 is still correct; the text is checked in a real browser.
- [Later texts written directly in a page] → A rule in `AGENTS.md`; the key test cannot see such texts.
