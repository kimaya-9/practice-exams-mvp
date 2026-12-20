# Tasks

No test framework exists yet (Jest arrives in build plan Phase 7). Tasks are verified with commands (`curl`, `npm run build`, `openspec validate`), on GitHub and on the live site.

## 1. Health endpoint

- [x] 1.1 Create `app/api/health/route.js`: `await connection()`, then return exactly `status`, `app`, `version`, `commit`, `environment`, `time` with `Cache-Control: no-store`; verify `npm run build` lists `/api/health` as dynamic (ƒ), not static (○)
- [x] 1.2 Check locally with `npm run dev`: `/api/health` returns 200, `"environment": "development"`, `"commit": "local"`, only the six keys, and a different `time` on two calls a second apart

## 2. CI on every pull request

- [x] 2.1 Create `.github/workflows/ci.yml` (job `check`: Node 22, `npm ci`, lint, build, `npx -y @fission-ai/openspec@2.4.1 validate --all --strict --no-interactive`); verify the same four commands pass locally in that order
- [x] 2.2 Add the CI and health-check commands to `AGENTS.md` (Commands section); verify the file still reads as a short map

## 3. Scheduled live health check

- [x] 3.1 Create `.github/workflows/health-check.yml` (cron every 3 hours at minute 17 (`17 */3 * * *`) + `workflow_dispatch`, `HEALTH_URL` variable, `curl --fail --retry 2 --max-time 30`, `jq` check of `.status == "ok"`, prints the response); verify the check logic locally against the running dev server's `/api/health`, and that it fails against a URL that returns 404

## 4. Reproducible deployment process (docs)

- [x] 4.1 Add a "Deployment" section to `README.md`: live URL and health URL, the step-by-step process (branch → PR → CI green + Vercel preview → merge → auto deploy → verify `/api/health`), roll back, making the `check` status required, the 60-day schedule pause; verify every link and command in it is correct
- [x] 4.2 Update the README status table (deployment ✅) and `docs/preppilot-next.md` (deployment no longer "later"; Vercel connected); verify no other doc still says deployment is postponed

## 5. Integration check

- [x] 5.1 Run `npm run lint`, `npm run build` and `openspec validate --all --strict --no-interactive`; all pass
- [x] 5.2 Walk the spec scenarios that can be checked locally (health endpoint, live answer, only allowed fields) and confirm each

## Workflow follow-up

- Owner: commit, push and open the PR. Check that the PR shows the green `check` and a Vercel preview, and that the preview's `/api/health` reports `"environment": "preview"`.
- Owner: merge. Check that production `/api/health` reports `"environment": "production"` with the new commit. Run "Health check" once by hand (Actions → Health check → Run workflow) and see it pass.
- Owner: make `check` a required status check on `main` (README steps).
- Owner: take the screenshot and paste the Vercel URL into the course exercise.
- Then sync and archive `add-deployment-foundation`.
