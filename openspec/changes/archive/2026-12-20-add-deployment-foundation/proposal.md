# Proposal

## Why

PrepPilot is already online at https://preppilot-lac-nine.vercel.app/, but nothing yet proves the server side works, checks a change before it goes live, or notices when the site is down. The course exercise "Deployment Foundation" asks for exactly that: a live frontend and backend, an automated deployment workflow, a health check, and one reproducible deployment process. Doing it now, with a small shell, means every later feature ships through the same safe path.

## What Changes

- **Health endpoint:** a new backend route `GET /api/health` that answers live on every request with a small JSON status: app name, version, short commit id, environment and current time. It contains no secrets and is never cached.
- **CI on every pull request and on `main`:** a GitHub Actions workflow that installs dependencies, then runs lint, the production build and OpenSpec validation. A red check means "don't merge".
- **Scheduled health check:** a GitHub Actions workflow that calls the live `/api/health` every 3 hours (and on demand). It fails if the site doesn't answer `200` with `"status": "ok"`. GitHub then emails the owner.
- **Documented deployment process** in the README: branch → PR → CI green + Vercel preview → merge → automatic production deploy → verify `/api/health`. It also covers how to roll back, and the live URL.
- **Docs:** `docs/preppilot-next.md` no longer lists deployment as "later"; the README status table gets a deployment row.
- **Done by the owner by hand (documented, not code):**
  - connecting Vercel (already done)
  - making the CI check required before merging (GitHub branch protection)
- **Out of scope:** Sentry and Langfuse (build plan Phase 10), browser tests (Phase 7), a custom domain, Supabase.

## Capabilities

### New Capabilities
- `service-health`: how anyone (people, CI, monitors) can tell whether the deployed PrepPilot backend is up and which version is running, and how failures get noticed.

### Modified Capabilities
- None. `app-shell` is unchanged.

## Impact

- **New code:** `app/api/health/route.js`.
- **New CI config:** `.github/workflows/ci.yml`, `.github/workflows/health-check.yml`.
- **Docs:** `README.md` (Deployment section, status), `docs/preppilot-next.md`, `AGENTS.md` (commands list mentions CI).
- **External systems:**
  - GitHub Actions: free minutes for the repo.
  - Vercel: already connected; preview deployments appear on PRs automatically.
  - No new accounts, no new npm dependencies.
- **Security:** the health response exposes only non-secret build info (version, short commit, environment). No env secrets, no user data.
