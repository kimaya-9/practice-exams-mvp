# Design

## Context

The app is a Next.js 16 App Router shell in plain JavaScript with placeholder `/login` and `/account` pages and a public `/api/health` route. There is no database and no Supabase package yet. Next.js 16 renamed `middleware.js` to `proxy.js` (see `node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md`). Stack and security rules are fixed in `AGENTS.md`. Requirements: see `specs/`.

## Goals / Non-Goals

**Goals:**
- One SQL file the owner can paste into the Supabase SQL Editor and re-run safely.
- Auth that works locally (`npm run dev`) and on Vercel with the same code.
- The grader can sign in as the demo parent after running one seed command.

**Non-Goals:**
- Social / magic-link login, email confirmation flows, profile editing.
- Any exam UI (list, form, review). The tables exist now, the screens come later.
- Automated tests: Jest/Playwright arrive in build plan Phase 7. This change is verified by hand against the spec scenarios.

## Decisions

**1. `@supabase/ssr` with cookie sessions.** Browser client (`lib/supabase/client.js`) for forms; server client (`lib/supabase/server.js`) for server components and server actions, reading cookies via `next/headers`. *Alternative:* plain `supabase-js` with localStorage — rejected because server-rendered pages and the proxy could not see the session.

**2. `proxy.js` does the redirect.** It refreshes the session cookie on every request and redirects signed-out visitors to `/login?next=<path>`. Public paths: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/*`, `/api/health`, static files. Signed-in visitors on `/login` or `/signup` go to `/`. Pages also call `supabase.auth.getUser()` themselves where they need the user (account page), so a proxy bug does not leak data — RLS is the real wall. *Alternative:* check in every page — rejected as easy to forget.

**3. Server Actions for sign-in, sign-up, sign-out, reset.** Forms post to server actions in `app/(auth)/actions.js`, so errors render without client-side state libraries. The `next` value is only accepted if it starts with `/` and not `//` (no open redirect).

**4. Password reset via `/auth/confirm`.** The reset email links to `/auth/confirm?token_hash=…&type=recovery&next=/reset-password`; that route verifies the token with `verifyOtp`, sets the session, and redirects. `/reset-password` then calls `updateUser({ password })`. *Alternative:* implicit-flow hash tokens — rejected, they don't reach the server.

**5. Schema in `supabase/schema.sql`, idempotent.** `create table if not exists`, `drop policy if exists` before `create policy`, `create or replace function`. Constraints: `difficulty in ('easy','medium','hard')`, `num_questions between 5 and 20`, `status in ('draft','approved') default 'draft'`, `version >= 1`, `unique (exam_id, number)`. Foreign keys: `exams.owner_id → auth.users(id) on delete cascade`, `questions.exam_id → exams(id) on delete cascade`. `owner_id default auth.uid()`.

**6. RLS policies.** `exams`: one policy each for select/insert/update/delete with `owner_id = (select auth.uid())`. `questions`: same four, using `exists (select 1 from exams e where e.id = exam_id and e.owner_id = (select auth.uid()))`. No policies for the `anon` role, so signed-out requests get nothing.

**7. Draft-on-edit trigger.** `after update on questions` → `update exams set status = 'draft' where id = new.exam_id and status = 'approved'`. It runs as the caller (not `security definer`), so RLS still applies.

**8. Seed script `scripts/seed-demo.mjs`, run with `node --env-file=.env.local`.** Uses the secret key (admin API) to find or create `demo@example.com` with `DEMO_USER_PASSWORD`, then deletes that user's exams and inserts the two demo exams with 5 questions each. Delete-then-insert makes re-runs produce no duplicates. Exposed as `npm run seed`. *Alternative:* SQL seed — rejected, creating an auth user with a password in SQL is fragile and would put the password in a file.

**9. Header stays as is.** The account link already exists; no sign-out in the header (it lives on `/account`) to keep the shell unchanged.

## Risks / Trade-offs

- [Supabase email rate limits on the free plan block reset emails during testing] → Test reset sparingly; "Confirm email" is turned off for sign-up, so only reset sends mail.
- [Reset link points to the wrong host] → Owner sets Supabase Site URL and Redirect URLs to `http://localhost:3000` and the Vercel URL; the reset action builds the link from the request origin.
- [Proxy runs on every request and slows pages] → Matcher excludes `_next/static`, `_next/image`, icons and images.
- [Missing env vars crash the app locally for the grader] → README setup steps and `.env.example` list every variable; the client helpers throw a clear message naming the missing variable.
- [Secret key leaks into the bundle] → Only the seed script reads `SUPABASE_SECRET_KEY`; checked by searching the build output for `SUPABASE_SECRET`.

## Migration Plan

1. Owner creates the Supabase project (Frankfurt), runs `supabase/schema.sql`, turns off "Confirm email", sets Site URL / Redirect URLs, fills `.env.local`.
2. Owner adds `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` on Vercel (Production + Preview) **before** merging, otherwise the deployed app redirects every page to a broken login.
3. Run `npm run seed`; merge the PR. Rollback: Vercel Instant Rollback to the previous deployment; the tables can stay, they are unused by the old code.
