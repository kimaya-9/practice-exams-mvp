# Proposal

## Why

PrepPilot stores exams per parent, so before any exam can be generated or saved we need accounts and a database that keeps each parent's data private. This is the first change of the core slice (`docs/preppilot-slice.md`, order 1); every later change (`add-exam-generation`, `add-exam-review`, `add-print-and-delete-account`) depends on it.

## What Changes

- Add `supabase/schema.sql`: the `exams` and `questions` tables with check constraints, Row Level Security (parents see only their own rows), `on delete cascade` from user → exams → questions, and a trigger that sets an exam back to `draft` when one of its questions is edited.
- Add Supabase client helpers in `lib/` (browser and server) using only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- Replace the `/login` placeholder with a working sign-in form; add `/signup`, `/forgot-password` and `/reset-password` pages.
- Add a `proxy.js` (Next.js 16's renamed middleware) that refreshes the session and redirects signed-out visitors to `/login`.
- Replace the `/account` placeholder with the signed-in parent's email and a "Sign out" button.
- Add a demo seed script (`scripts/seed-demo.mjs`) that creates the demo parent with one approved and one draft exam. It reads the demo password and the secret key from `.env.local`, never from the repo, and can be re-run.
- **BREAKING** (for the shell spec only): `/login` and `/account` stop being placeholders, and all app pages now require sign-in.

Out of scope (later changes): the setup form, AI generation, review/edit, print, delete account, limits and anything in `docs/preppilot-next.md`.

## Capabilities

### New Capabilities
- `user-auth`: sign up, sign in, sign out, forgot and reset password, protected pages that redirect to `/login`, and the account page.
- `exam-data`: the stored data model for exams and questions, its rules (constraints, draft-on-edit, cascade delete), per-parent privacy via Row Level Security, and the demo seed data.

### Modified Capabilities
- `app-shell`: the "Placeholder pages" requirement is replaced by "Placeholder exam pages" (only `/` and `/exams/new`); `/login` and `/account` become real pages owned by `user-auth`.

## Impact

- **New dependencies:** `@supabase/supabase-js`, `@supabase/ssr`.
- **New files:** `supabase/schema.sql`, `lib/supabase/client.js`, `lib/supabase/server.js`, `proxy.js`, auth pages under `app/`, `scripts/seed-demo.mjs`.
- **Changed files:** `app/login/page.js`, `app/account/page.js`, `.env.example` (add `DEMO_USER_PASSWORD`), `README.md` (setup steps).
- **External systems:** a Supabase project in Frankfurt (owner creates it and runs the SQL); env vars `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` in `.env.local` and on Vercel; Supabase Auth URL configuration for localhost and the Vercel URL.
- **Security:** `SUPABASE_SECRET_KEY` is used only by the seed script (and later account deletion), never in browser code.
