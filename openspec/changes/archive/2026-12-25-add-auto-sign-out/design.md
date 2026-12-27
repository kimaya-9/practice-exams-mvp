# Design: Automatic sign-out

## Context

`proxy.js` runs before every page and checks the login. Supabase renews the login on every visit, and its cookies last 400 days, so a login never ends by itself. Supabase offers a limit for unused logins only in paid plans.

## Goals / Non-Goals

**Goals:** protect the answers on a shared device; one clear rule in one place; no extra work for parents who use the app.

**Non-Goals:** protection against someone who can read or change the browser's cookies; a time limit for parents who keep using the app.

## Decisions

**1. A cookie with the time of the last use.** `proxy.js` compares it with the clock and renews it at most once a minute. Scripts in the page cannot read it. A table in the database would need a query on every page. The time in Supabase's own login token was considered, but it only shows the last renewal, not the last use.

**2. The rule is a plain function in `lib/last-use.js`.** It gets the stored time and the current time and answers "signed out", "renew" or "nothing to do". This way 4 and 6 hours can be tested without waiting. A missing or unreadable time, or one in the future, starts the 5 hours now.

**3. Without a login, the stored time is deleted.** Otherwise a parent who signs in the next morning would be signed out again at once, because of the time from yesterday.

Signing in and signing up store the time themselves. `proxy.js` would only do it with the next page, so a page left open right after signing in would never count as unused.

**4. Sign out on this device only.** Supabase ends this one login, and the cookies are removed even if Supabase cannot be reached. The parent's phone stays signed in.

**5. Links from emails are left alone in `proxy.js`.** Signing out also deletes the code that a reset link needs. `/auth/confirm` therefore deletes the stored time itself, but only after the link was accepted. With an invalid link the old time stays, and the next page signs out.

**6. Requests that save something get no redirect.** For `/api/...` the login is removed and the request continues, so the existing answer "signed out" (401) and the message in the form are used.

**7. A small component for pages left open.** The server cannot hide a page that is already on the screen. The component checks once a minute, and when the tab becomes visible again, whether the page has been open for 5 hours. Then it asks the app, and only if the 5 hours without use are over does it open the sign-in page. `proxy.js` answers this question without counting it as use. Simply loading the page again was rejected: that would be a use, could keep an open page visible for another 5 hours, and would empty a form while the parent works in another tab.

**8. The explanation is a fixed word in the address** (`/login?reason=idle`). The page knows only this one word and shows its own text, so nobody can put a text of their own on the sign-in page.

## Risks / Trade-offs

- Unsaved entries in a form are lost when an untouched page changes to the sign-in page after 5 hours → acceptable: only the short form for a new exam is affected today. Keep this in mind for editing exams.
- Someone with technical skill could change the cookie → they need the parent's open browser, where they could read the exams anyway.
- 5 hours still leave time in which a child can look → "Sign out" stays available; the time is one number in one file.
- A mistake here could lock parents out → tests for every case of the rule, and a check on the Preview before merging.

## Migration Plan

No database change and no new setting. Rollback: revert the pull request; the extra cookie is then ignored.
