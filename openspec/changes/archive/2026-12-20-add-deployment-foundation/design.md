# Design

## Context

- **Vercel:** the project `preppilot` is connected to `kimaya-9/practice-exams-mvp`. Pushes to `main` deploy to production (https://preppilot-lac-nine.vercel.app/), and pull requests get preview deployments automatically. `AI_MODE=demo` is set. Nothing in the repo configures Vercel; it uses the Next.js defaults.
- **Next.js 16 with Cache Components on:** the docs (`migrating-to-cache-components.md`, Route Handlers) say a `GET` route handler is **prerendered at build time** when it reads no runtime data. A naive health route would return the build-time snapshot forever, even if the server were broken. `connection()` from `next/server` makes rendering wait for a real request.
- **No `.github/` folder yet.** OpenSpec is installed globally on the owner's machine only. The CLI needs Node ≥ 22.20, and the owner runs Node 26.
- See proposal.md for motivation and `specs/service-health/spec.md` for the required behaviour.

## Goals / Non-Goals

**Goals:**
- A health check that tells the truth about the *running* server, not the build.
- Every change is checked the same way, automatically, before merge.
- Downtime is noticed without the owner watching, with no new accounts.

**Non-Goals:**
- Error tracking and AI tracing (Sentry, Langfuse: Phase 10).
- Browser end-to-end tests (Phase 7). CI gets a slot for them later.
- Checking the database in the health route: there is no database yet. `add-auth` can extend it.

## Decisions

1. **`app/api/health/route.js` calls `await connection()` first.**
   - This makes the handler run per request instead of being prerendered.
   - It returns `Response.json(...)` with `Cache-Control: no-store`, so neither Vercel's CDN nor browsers cache it.
   - *Alternative:* `export const dynamic = "force-dynamic"` is the old route-segment config, which the Cache Components guide says to remove.

2. **Fields come from safe build info only:**
   - `version` from `package.json` (imported on the server only)
   - `commit` from the first 7 characters of `VERCEL_GIT_COMMIT_SHA`, else `"local"`
   - `environment` from `VERCEL_ENV`, else `"development"`
   - `time` from `new Date().toISOString()`

   The response object is built explicitly from these six fields, never by spreading `process.env`, so no secret can leak by accident.

3. **CI = one GitHub Actions job** `check` in `.github/workflows/ci.yml`:
   - It runs on `pull_request` and on `push` to `main`, on `ubuntu-latest` with Node 22 (`actions/setup-node` with npm cache).
   - Steps: `npm ci` → `npm run lint` → `npm run build` → `npx -y @fission-ai/openspec@<same version as local> validate --all --strict --no-interactive`.
   - Pinning the OpenSpec version keeps results identical to the owner's machine. *Alternative:* `@latest`, which could break CI on an upstream release.
   - *Alternative:* relying on Vercel's own build as the check. That only covers the build, not lint or spec validation.

4. **Scheduled health check in `.github/workflows/health-check.yml`:**
   - Triggered by `schedule` (cron `17 */3 * * *`, every 3 hours at minute 17 to avoid the busy top of the hour) and by `workflow_dispatch` (a manual "Run workflow" button).
   - Why every 3 hours: GitHub counts every run as at least 1 minute. Hourly = about 720 minutes a month, every 3 hours = about 240, out of 2,000 free minutes for a private repo.
   - *Alternative:* hourly, if the repo becomes public (public repos have unlimited minutes).
   - It uses `curl --fail --retry 2 --max-time 30` on the URL from a workflow-level `HEALTH_URL` variable, then checks `.status == "ok"` with `jq` (preinstalled on GitHub runners). It prints the response either way.
   - GitHub emails the person who last changed the cron schedule when a scheduled run fails. That's the owner, once they commit this file, which makes the owner the named alert owner.
   - *Alternative:* an external uptime service (UptimeRobot, Better Stack) needs a new account, and the course asks for a simple, understandable pipeline.

5. **Process lives in the README, not in a script:**
   - Section "Deployment": the steps, the live URL, the health URL.
   - How to roll back: Vercel → Deployments → pick the last good one → "Instant Rollback", or `git revert` + PR.
   - How to make the CI check required (GitHub → Settings → Rules/Branches → require status check `check`).

## Risks / Trade-offs

- **GitHub pauses scheduled workflows after 60 days without repo activity.** The README notes it; any commit or a manual run re-enables it.
- **Cron runs can start a few minutes late on GitHub.** That's fine for a 3-hourly check. Trade-off: an outage can go unnoticed for up to about 3 hours; the manual "Run workflow" button checks immediately.
- **Making the CI check required is a manual GitHub setting.** If it's skipped, a red PR could still be merged. The README gives the exact clicks, and the owner does them once.
- **CI builds without Vercel env vars.** Today nothing needs them. When Supabase arrives (`add-auth`), CI will need non-secret placeholders or GitHub secrets; that change handles it.
- **The health URL is hard-coded in the workflow.** If the Vercel domain changes, one line must be updated; it's documented next to the variable.
