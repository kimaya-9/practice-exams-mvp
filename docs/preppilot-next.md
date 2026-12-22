# PrepPilot: later (not in the MVP)

These items get **no OpenSpec change** yet. Do not build them.

## Postponed features (from the build plan)
- Daily generation limit
- Uploading school worksheets
- Payments
- Progress tracking for the child
- Pixel-perfect design and advanced animations
- Full responsiveness (mobile layouts)
- Edge cases that have not been validated with users

## Waiting for the course provider's answer
- **Live AI during grading:** the MVP runs in `AI_MODE=demo` until it is clear who provides an API key.
- **Public or private repository**, and how credentials are handed over.

## Quality and operations work (after the slice works)
These are planned in the build plan, but come after the core slice:
- Tests: Jest (unit, integration, functional) and Playwright (browser E2E), build plan Phase 7
- Evals for AI quality (needs live mode), Phase 8
- Pre-push hook, playbook D4 (CI on GitHub Actions already runs on every PR)
- Playwright tests in CI, once they exist
- Observability: Sentry and Langfuse, Phase 10
- **Before real users:** turn Supabase **Confirm email** back on (it is off for local testing and grading) and set up a custom SMTP sender, since the free Supabase mailer is heavily rate-limited

## Already done (no longer "later")
- **Deployment:** Vercel is connected and deploys every merge to `main`, with a health check (`/api/health`), CI on every PR and a check every 3 hours. It's required by the course exercise "Deployment Foundation". See README "Deployment".
