<p align="center"><img src="public/logo.svg" width="96" alt="PrepPilot logo: a sky-blue pencil with orange wings"></p>

# PrepPilot

**AI practice exams that parents check before their child sees them.**

Parents spend a lot of time putting practice exams together: searching for worksheets that rarely match their child's class and topic, copying questions from schoolbooks, or writing them by hand. PrepPilot generates a practice exam with AI, lets the parent check, edit and approve it, and prints a question paper with a separate answer sheet.

**Flow:** sign in → setup form → AI generates questions → review & edit → approve → print

> 🚧 Work in progress. The status table shows what already works.

## Tech stack
| Layer | Choice |
|---|---|
| Frontend | Next.js (React, App Router), JavaScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database + login | Supabase (Postgres + Auth), hosted in Frankfurt |
| AI | Anthropic Claude (`claude-haiku-5-5`), with a free demo mode |
| Specs | OpenSpec |
| Tests | Jest + Playwright |
| Hosting + CI | Vercel + GitHub Actions |

## Run it locally

**You need:** Node.js 22 or newer (check with `node -v`), and Git.

1. Clone the project and install:
   ```bash
   git clone https://github.com/kimaya-9/practice-exams-mvp.git
   cd practice-exams-mvp
   npm install
   ```
2. Create your settings file by copying the template:
   ```bash
   cp .env.example .env.local      # Windows PowerShell: Copy-Item .env.example .env.local
   ```
   Then fill in the values. Graders: the values are provided separately with the submission, not in this repository.
3. Start the app:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000. You see the **start page**; the card at the bottom signs you in.
5. Sign in as the demo parent: `demo@example.com` with the password from `DEMO_USER_PASSWORD` in your `.env.local`. Or click **Create an account** and use your own email.

### Your own Supabase project (only if you don't use the provided values)
1. Create a project at [supabase.com](https://supabase.com), region **Frankfurt (eu-central-1)**.
2. **SQL Editor** → **New query** → paste all of [`supabase/schema.sql`](supabase/schema.sql) → **Run**. It creates the `exams` and `questions` tables with Row Level Security. It is safe to run again. If a change adds something to this file, run it again **before** you start or deploy the new version.
3. **Authentication** → **Sign In / Providers** → **Email**: turn **Confirm email** off (for local testing).
4. **Authentication** → **URL Configuration**: Site URL `http://localhost:3000`; add `http://localhost:3000/**` to Redirect URLs (plus your Vercel URL with `/**` if you deploy).
5. **Project Settings** → **API Keys**: copy the project URL, the publishable key (`sb_publishable_…`) and the secret key (`sb_secret_…`) into `.env.local`. Choose a `DEMO_USER_PASSWORD` (at least 8 characters).
6. Create the demo parent with two sample exams:
   ```bash
   npm run seed
   ```
   Safe to run again: it replaces the demo exams, never duplicates them.

### Demo mode (no AI costs)
`AI_MODE=demo` in `.env.local` (the default) uses sample questions instead of calling the AI. Every question is marked as a sample. Everything else works the same. Real AI questions are not connected yet: with any other value, creating an exam is refused with a message.

## Checking an exam
- **Edit:** a parent can correct every question and answer. The database keeps the first text, so each change can be taken back later.
- **Approve:** the parent marks a checked exam as approved. Changing it afterwards makes it a draft again.
- **Another version:** a new draft with the same settings and other questions. All versions stand in one box in "My exams".
- **Delete:** the bin deletes one version for good, after a question.
- **Subject designs:** pictures, letters and colours are in [`lib/subject-design.js`](lib/subject-design.js) and [`components/subject-icon.js`](components/subject-icon.js). "My exams" shows 10 exams per page (`EXAMS_PER_PAGE` in [`lib/exam-view.js`](lib/exam-view.js)).

## Printing an exam
1. Approve the exam. A draft cannot be printed.
2. Click **Print** in the message "Exam approved" or on the page of the exam.
3. Click **Print question paper** for your child, and **Print answer sheet** for yourself. They are printed separately, so the answers never stand on the back of the questions.
4. The browser's print window opens. Select your printer at the top, or save a PDF. It is named like "PrepPilot - Class 5 - Mathematics - fractions - Version 2 - Answer sheet". Tick "Background graphics" there for a faint PrepPilot behind the text. If a browser still adds its own date and address, switch off "Headers and footers" there.

The labels on both sheets are in the language of the exam. The sheets are in [`components/print-sheets.js`](components/print-sheets.js).

## Deleting an account
On the **Account** page, parents can delete their account with all exams. They enter their password again, and nothing can be brought back. The shared demo account cannot be deleted.

- The server needs `SUPABASE_SECRET_KEY` for this, in `.env.local` and on Vercel. Without it, everything else works and deleting says that it is not available.
- The check and the order of the steps are in [`lib/delete-account.js`](lib/delete-account.js). Only `/api/delete-account` may use the secret key.
- To try it, create a new account. Don't use one with exams you want to keep.

## Automatic sign-out
After 5 hours without use, a parent is signed out on that device, because children may use the same computer. The sign-in page explains it and leads back to the wanted page. Pages left open change to the sign-in page by themselves.

- The time is one number: `IDLE_HOURS` in [`lib/last-use.js`](lib/last-use.js). The cookie `last-use` holds the time of the last use; `proxy.js` checks it.
- To try it, set `IDLE_HOURS` to `90 / 3600` (90 seconds) on your computer and load the page again. Don't commit that.

## Languages
The app is in English and German. The first visit follows the browser's language; the **EN | DE** switch in the header changes it and remembers the choice on that device.

- All texts are in [`lib/texts/en.js`](lib/texts/en.js) and [`lib/texts/de.js`](lib/texts/de.js), under the same names. To change a text, edit it there. If a translation is missing, `node --test` fails and names it.
- The pages are in `app/[lang]/`, but the addresses have no language: `/login` is the same link for everyone. `proxy.js` picks the language.
- The emails from Supabase are not translated.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Start the app locally |
| `npm run seed` | Create or reset the demo parent `demo@example.com` with two sample exams |
| `npm run lint` | Check code style |
| `npm run build` | Build the app for production |
| `node --test` | Run the regression tests; run `npm run build` first, because some tests read the finished pages (Jest replaces this in a later phase) |
| `openspec validate --all --strict --no-interactive` | Check the specs |

## Deployment

**Live app:** https://preppilot-lac-nine.vercel.app/
**Health check:** https://preppilot-lac-nine.vercel.app/api/health

The app runs on [Vercel](https://vercel.com) (project `preppilot`), connected to this GitHub repository. Every merge to `main` goes live automatically. Nobody deploys by hand.

### How a change goes live
1. **Branch:** `git switch -c <change-name>`. Never work on `main`.
2. **Push and open a pull request** against `main`.
3. **Wait for two things on the PR:**
   - ✅ **CI check** (`.github/workflows/ci.yml`, job `check`): `npm ci` → lint → build → regression tests → OpenSpec validation. Red = fix it first; click the failing step to see why.
   - 🔍 **Vercel preview:** a test copy of the app. Open `<preview-url>/api/health`; it should show `"environment": "preview"` and `"database": "ok"`.
4. **Merge the PR.** Vercel builds and deploys `main` to production in about a minute.
5. **Verify:** open https://preppilot-lac-nine.vercel.app/api/health. It should show `"status": "ok"`, `"database": "ok"`, `"environment": "production"` and the new short commit id (compare with `git log --oneline -1` on `main`).

### Monitoring
- `.github/workflows/health-check.yml` calls `/api/health` **every 3 hours**. If the site or its database is down, the run fails and GitHub emails the repository owner. The run shows the response it received.
- `/api/health` also asks the database a question on every call. `"database": "error"` (HTTP 503) means the database is down, too slow (over 5 seconds), missing its tables, or open to strangers. Look in the Supabase dashboard first: is the project paused? The reason is in Vercel → **Logs** (search for "Health check").
- Run it any time: GitHub → **Actions** → **Health check** → **Run workflow**.
- GitHub pauses scheduled workflows after 60 days without activity in the repo. Any commit, or a manual run, turns it back on.

### Roll back a bad deployment
- **Fastest:** Vercel → project `preppilot` → **Deployments** → choose the last good one → **⋯** → **Instant Rollback**. The site switches back within seconds.
- **Then fix the code:** `git revert <commit>` on a new branch → PR → merge. That deploys the fixed version normally.

### Make the CI check required (one-time setting)
GitHub → **Settings** → **Rules** → **Rulesets** → **New branch ruleset** → name `main`, Enforcement **Active**, target branch **Default** → tick **Require status checks to pass** → **Add checks** → `check` → **Create**.
(On a *private* repository with a free GitHub account, GitHub doesn't enforce rulesets. Then the rule is simply: never merge a PR with a red check.)

### Settings on Vercel
| Name | Value | Note |
|---|---|---|
| `AI_MODE` | `demo` | No AI costs. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Production + Preview |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` | Production + Preview. Safe in the browser; Row Level Security protects the data. |
| `SUPABASE_SECRET_KEY` | `sb_secret_…` | Production + Preview. Server only, never in browser code. |

Secrets are added on Vercel only, never in the repo. `DEMO_USER_PASSWORD` is not needed on Vercel: the seed runs locally.

## Status
| Part | Status |
|---|---|
| Project setup (Next.js, Tailwind, shadcn/ui) | ✅ |
| Specs and agent docs (OpenSpec, AGENTS.md) | ✅ |
| Branded app shell (logo, colours, header) | ✅ |
| Deployment (Vercel, health check, CI, scheduled monitoring) | ✅ |
| Login and database (sign up, sign in, password reset, greeting, name and password settings, Row Level Security, demo seed) | ✅ |
| Create an exam: form, sample questions, saved as a draft, list and page of an exam | ✅ |
| Automatic sign-out after 5 hours without use | ✅ |
| Check an exam: edit, approve, more versions, delete | ✅ |
| Real AI questions | ⏳ |
| Print the question paper and the answer sheet | ✅ |
| Progress bar from the form to the paper | ✅ |
| Delete account | ✅ |
| Tests, evals, observability | ⏳ |

## Project docs
- [`AGENTS.md`](AGENTS.md): rules and commands for AI coding agents
- [`docs/preppilot-shell.md`](docs/preppilot-shell.md), [`docs/preppilot-slice.md`](docs/preppilot-slice.md), [`docs/preppilot-next.md`](docs/preppilot-next.md): what gets built, and what doesn't
- `openspec/`: specs and change proposals
