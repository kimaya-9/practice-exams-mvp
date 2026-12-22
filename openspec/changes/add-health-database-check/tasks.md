# Tasks

## 1. Database check

- [x] 1.1 Write `tests/health.test.mjs` first: `42501` → "ok"; successful read, wrong key, missing table, unreachable and too slow → "error"; verify it fails before the code exists
- [x] 1.2 Add `lib/health.js` with `checkDatabase()` (5-second limit, logs only the error code); verify all tests pass with `node --test`
- [x] 1.3 Use it in `app/api/health/route.js` (new field `database`, `status` and HTTP 503 on error); verify locally: 200 and "ok" with the real settings, 503 and "error" with an unreachable database address, exactly the 7 allowed fields in both cases

## 2. Monitoring and docs

- [x] 2.1 Show the response when the scheduled check fails (`--fail-with-body` in `health-check.yml`); verify the script against a healthy, an unhealthy and a recovering local server (`tests/health-workflow.test.mjs`)
- [x] 2.2 Update the README (health check, monitoring, "Verify" step); verify it mentions `database` and what to do when it says "error"

## 3. Finish

- [x] 3.1 Run lint, tests, build and `openspec validate --all --strict --no-interactive`; verify all pass and no secret key is used in `lib/health.js` or the route
- [ ] 3.2 Owner: open the PR; verify the Preview's `/api/health` shows `"database": "ok"`, then merge
- [ ] 3.3 After the merge, run the "Health check" workflow by hand on GitHub; verify it is green
