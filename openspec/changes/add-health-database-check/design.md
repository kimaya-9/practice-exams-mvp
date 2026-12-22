# Design

## Context

`app/api/health/route.js` builds a fixed JSON answer and always returns 200. Signed-out visitors ("anon") have no rights on `exams` (`revoke all … from anon` in `supabase/schema.sql`). A test against the real project showed that asking for `exams` with only the publishable key returns HTTP 401 with Postgres error code `42501` (permission denied), while a wrong key returns 401 without that code and a missing table returns 404 with `PGRST205`.

## Goals / Non-Goals

**Goals:**
- Notice within 3 hours when the database is down, paused, or missing its tables.
- Keep the endpoint public, fast and free of secrets.

**Non-Goals:**
- Checking sign-in emails, the AI provider or response-time trends.
- Counting users or exams.

## Decisions

**1. "Permission denied" is the healthy answer.** The check requests one exam id as a signed-out visitor and expects code `42501`. Only Postgres itself gives this answer, so it proves four things at once: the database is up, the key is valid, the table exists and strangers are locked out. Any other answer, including a successful one, is an error. *Alternatives:* the secret key could read real rows, but a public endpoint should not use it; a new SQL function would mean another step in Supabase for everyone who sets up the project; Supabase's `/auth/v1/health` only proves the login service runs, not the tables.

**2. The logic lives in `lib/health.js`.** `checkDatabase()` takes the URL, key, `fetch` function and time limit as inputs and returns "ok" or "error". The tests can pass in fake answers, so CI needs no database or keys. The route only combines the result with the existing fields.

**3. Plain `fetch` instead of the Supabase client.** It is one request, needs no login cookies, and `AbortSignal.timeout(5000)` gives a clean time limit.

**4. HTTP 503 when unhealthy.** The scheduled check already fails on any code other than 200, and 503 means "temporarily unavailable". Its `curl --retry 2` tries again after a 503, so one short hiccup does not send an email.

**5. `curl --fail-with-body` in the workflow.** Plain `--fail` hides the response, so the owner would not see `"database": "error"`. The answer goes to a file (`--output`), because curl then replaces it on every retry; printed answers would pile up and turn a recovered site into a false alarm. Vercel's logs hold the reason (error code or "timeout" only).

## Risks / Trade-offs

- [Anyone can call the endpoint, and each call reaches the database] → The request is tiny and is refused before any data is read. Acceptable for the MVP; limits come later (`docs/preppilot-next.md`).
- [A future change gives signed-out visitors access to `exams`] → The health check turns red. That is intended: it would be a privacy bug.
- [Supabase changes the error code] → The check would report an error although all is well. `42501` is a standard Postgres code, so this is unlikely, and the log shows the code.
- [The Supabase values are missing entirely] → `proxy.js` already stops every request with a clear error (HTTP 500), so the scheduled check fails as well.
