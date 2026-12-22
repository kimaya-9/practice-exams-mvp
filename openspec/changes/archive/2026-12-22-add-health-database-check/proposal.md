# Proposal

## Why

Since `add-auth`, PrepPilot needs its Supabase database: without it nobody can sign in. But `/api/health` still says "ok" even when the database is down, so the 3-hourly check would not notice.

## What Changes

- `/api/health` asks the database one small question on every call and reports the answer in a new field `database` ("ok" or "error").
- If the database does not answer correctly within 5 seconds, `status` becomes "error" and the response is HTTP 503, so the scheduled check fails and GitHub emails the owner.
- The scheduled check prints the response it received when it fails, so the email leads straight to the cause.
- Regression tests for the database check, run in CI with the existing `node --test` step.
- The CI requirement in the spec now also names the regression tests that CI has run since `add-auth`.
- Not included: checks for sign-in emails or the AI, a status page, new dependencies, database changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities
- `service-health`: the health endpoint also checks the database, answers 503 when it is unhealthy, and has one more allowed field; failed scheduled checks show the response; CI also runs the regression tests.

## Impact

- **Code:** `app/api/health/route.js`, new `lib/health.js`, new `tests/health.test.mjs`, `.github/workflows/health-check.yml`, `README.md`.
- **Database:** no changes and nothing to run in Supabase.
- **Settings:** no new environment variables. Uses the public Supabase URL and publishable key that are already set, never the secret key.
- **Local use:** `/api/health` on `npm run dev` is only "ok" with the Supabase values in `.env.local`, like the rest of the app.
