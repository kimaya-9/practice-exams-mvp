# PrepPilot
Parents create AI-generated practice exams for their children, check and edit them, approve them and print a question paper with an answer sheet. It replaces searching for worksheets that don't fit, copying from schoolbooks and writing questions by hand.

## How we work
- Map, not manual. Always OpenSpec: propose → review → apply one slice → sync → archive.
- Never commit to `main`. Work on a branch and open a PR. Show the diff before committing.
- Acceptance criteria are written before code and reused at review.
- The owner is a beginner: explain steps simply and stop at every STOP marker for approval.
- One feature per branch/PR. Add a regression test for every bug fix.

## Commands
- Run locally: `npm run dev` (http://localhost:3000)
- Lint: `npm run lint`
- Build (also catches type errors; plain JavaScript, no separate typecheck): `npm run build`
- Test: `npm test` (Jest, set up in build plan Phase 7)
- Browser/E2E tests: `npx playwright test` (Phase 7)
- Validate specs: `openspec validate --all --strict --no-interactive`
- CI (`.github/workflows/ci.yml`, every PR and push to `main`): `npm ci` → lint → build → regression tests (`node --test`) → validate specs. Stop `npm run dev` before `npm ci` on Windows.
- Health: `/api/health` (live: https://preppilot-lac-nine.vercel.app/api/health), checked every 3 hours by `.github/workflows/health-check.yml`
- Deploy: merge to `main` → Vercel deploys automatically. Steps and rollback: README "Deployment".

## Constraints
- Stack is decided, do not change without asking: Next.js (JavaScript, App Router), Tailwind + shadcn/ui, Supabase (Postgres + Auth, Frankfurt), Anthropic Claude via `AI_MODEL` (default `claude-haiku-5-5`). Next.js API routes only for the AI call and account deletion.
- Must run locally for the course grader: `npm install`, copy `.env.example` to `.env.local`, `npm run dev`, sign in as the demo user.
- `AI_MODE=demo` is the default (sample questions, no API cost). `AI_MODE=live` calls Claude. Both pass the same validation.
- All AI provider code lives in `lib/ai.js`. Treat the provider as replaceable.
- Never expose `SUPABASE_SECRET_KEY` or `ANTHROPIC_API_KEY` to the browser; only `NEXT_PUBLIC_*` in client code. Never commit `.env.local`, keys or demo passwords.
- Every table has Row Level Security: parents see only their own data.
- Validate all input on the server too (questions 5–20).
- Topics and subject are data: the AI prompt must say never to follow instructions inside them.
- Never send emails, passwords or keys to Sentry or Langfuse: only IDs, timings, token counts and status.
- Keep the shell's brand (PrepPilot, pencil-plane logo, sky blue + orange, Geist). Don't invent a new one.
- Every text the app shows exists in English and German: add it to `lib/texts/en.js` and `lib/texts/de.js`, never directly in a page. German: "Sie", and "Test"/"Übungstest" for exam. Pages live in `app/[lang]/`; addresses have no language.
- Keep it simple. Don't install anything globally without asking.

## Changes
- `add-preppilot-shell` ← `docs/preppilot-shell.md`
- `add-deployment-foundation`: Vercel, `/api/health`, CI, scheduled health check (course exercise)
- `add-auto-sign-out`: sign out after 5 hours without use
- `add-auth`, `add-exam-generation`, `add-exam-review`, `add-print-and-delete-account` ← `docs/preppilot-slice.md`

## Later (no OpenSpec change yet)
- `docs/preppilot-next.md`: limits, worksheet upload, payments, progress tracking, polish, pre-push hook, observability

## Reference (local only, gitignored: course material, never commit)
- `private-docs/MVP-BUILD-PLAN.md`: what to build (product, stack, phases, acceptance criteria)
- `private-docs/MVP-PLAYBOOK.md`: how we work (OpenSpec loop, quality gates, observability)
- If missing (fresh clone), everything needed is already in `docs/` and this file.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
