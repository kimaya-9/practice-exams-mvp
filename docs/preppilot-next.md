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
- **Deployment to Vercel** (build plan Phase 9, second half): the grader runs the app locally, so hosting is optional.
- **Public or private repository**, and how credentials are handed over.

## Quality and operations work (after the slice works)
These are planned in the build plan, but come after the core slice:
- Tests: Jest (unit, integration, functional) and Playwright (browser E2E), build plan Phase 7
- Evals for AI quality (needs live mode), Phase 8
- CI with GitHub Actions and a pre-push hook, Phase 9 and playbook D4
- Observability: Sentry and Langfuse, Phase 10
