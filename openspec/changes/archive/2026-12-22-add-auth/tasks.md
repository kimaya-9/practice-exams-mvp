# Tasks

## 1. Supabase project and schema

- [x] 1.1 Write `supabase/schema.sql` (tables, constraints, cascade, RLS policies, draft-on-edit trigger, idempotent) and verify it runs twice in a row in the Supabase SQL Editor without errors
- [x] 1.2 Owner: create the Supabase project in Frankfurt, run the SQL, turn off "Confirm email", set Site URL `http://localhost:3000` and Redirect URLs (localhost + Vercel URL); verify both tables show "RLS enabled" in the Table Editor
- [x] 1.3 Owner: copy URL, publishable key and secret key into `.env.local`; add `DEMO_USER_PASSWORD` to `.env.example` (empty) and verify `git status` does not list `.env.local`

## 2. Supabase clients and proxy

- [x] 2.1 Install `@supabase/supabase-js` and `@supabase/ssr`; verify `npm run build` passes
- [x] 2.2 Add `lib/supabase/client.js` and `lib/supabase/server.js` using only `NEXT_PUBLIC_*` variables, with a clear error if one is missing; verify by grepping that neither file mentions `SUPABASE_SECRET_KEY`
- [x] 2.3 Add `proxy.js` (session refresh, redirect signed-out visitors to `/login?next=…`, public paths incl. `/api/health`, signed-in users away from `/login` and `/signup`); verify signed out: `/` and `/exams/new` redirect, `/api/health` returns JSON

## 3. Auth pages

- [x] 3.1 Add server actions for sign-in, sign-up, sign-out, forgot and reset password, with safe `next` handling (only paths starting with a single `/`); verify `/login?next=//evil.com` lands on `/` after sign-in
- [x] 3.2 Replace `/login` with the sign-in form (email, password, generic error, links to sign-up and forgot password) in the shell's style; verify the "Successful sign-in", "Return to the requested page" and "Wrong password" scenarios
- [x] 3.3 Add `/signup` (min. 8 characters, error for short password and existing email); verify the three sign-up scenarios
- [x] 3.4 Add `/forgot-password`, `/auth/confirm` route and `/reset-password`; verify a reset email arrives, the link opens `/reset-password`, the new password works, and `/reset-password` without a session shows the "request a new link" message
- [x] 3.5 Replace `/account` with email + "Sign out"; verify the "Account shows email", "Sign out" and "Back button after sign-out" scenarios
- [x] 3.6 Add an eye button to every password field (sign-in, sign-up, new password); verify the "Show and hide the password" and "Hidden by default" scenarios

## 4. Demo seed

- [x] 4.1 Add `scripts/seed-demo.mjs` and `npm run seed` (`node --env-file=.env.local`); verify a first run creates the demo parent with one approved and one draft exam of 5 questions each, and a second run leaves exactly two exams
- [x] 4.2 Verify the script stops with an error and creates nothing when `DEMO_USER_PASSWORD` is empty

## 5. Data rules and privacy checks

- [x] 5.1 In the SQL Editor, verify constraints: `num_questions` 4 and 21 refused, difficulty `extreme` refused, duplicate question number refused
- [x] 5.2 Verify the draft-on-edit trigger: update a question of the demo's approved exam, its status becomes `draft` (then re-run `npm run seed`)
- [x] 5.3 Verify RLS: sign up a second parent, query the demo parent's exam id from that session → no rows; signed-out query → no rows
- [x] 5.4 Verify cascade: create a throwaway user with one exam, delete the user in the Supabase dashboard → its exam and questions are gone

## 6. Docs and integration

- [x] 6.1 Update `README.md`: Supabase setup steps, `npm run seed`, env var table on Vercel, status row; verify the steps work from a fresh `.env.local`
- [x] 6.2 Run `npm run lint`, `npm run build` and `openspec validate --all --strict --no-interactive`; verify all pass and the build output contains no `SUPABASE_SECRET`
- [x] 6.3 Owner: add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` on Vercel (Production + Preview); verify the PR's preview URL redirects `/` to `/login` and the demo parent can sign in there

## Workflow follow-up

- Show the diff, commit on branch `add-auth`, open a PR, merge after the CI check is green.
- Sync specs and archive the change (`/openspec-archive-change`).
