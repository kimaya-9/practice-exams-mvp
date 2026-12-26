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

## Idea: subscription per child, with a sibling discount
Not decided yet: prices, numbers and the payment provider.
- A parent subscribes for one child. The child has a name or nickname and a class; no other data about the child is stored.
- New exams are created for a child, so the class comes from the child. Another class needs another child.
- Every further child costs less (sibling discount), no matter which classes the children are in, e.g. Class 5 and Class 7.
- The class can move up once per school year. Correcting a mistake must stay possible.
- Each child has a monthly number of new exams; another version counts too. This limits the AI costs. Printing is not limited, because it costs nothing and cannot be controlled.
- Exams stay readable and printable after the subscription ends.
- Possible later: a few free exams to try the app, and a plan for teachers.
- Order: child profiles, then the monthly limit, then payments. The limit must exist before real AI questions are open to everyone.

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
