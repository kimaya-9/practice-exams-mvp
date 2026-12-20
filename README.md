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

## Run it locally

**You need:** Node.js 20 or newer, and Git.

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
4. Open http://localhost:3000

### Demo mode (no AI costs)
`AI_MODE=demo` in `.env.local` (the default) uses sample questions instead of calling the AI. Everything else works the same. For real AI questions, set `AI_MODE=live` and add an `ANTHROPIC_API_KEY`.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Start the app locally |
| `npm run lint` | Check code style |
| `npm run build` | Build the app for production |
| `openspec validate --all --strict --no-interactive` | Check the specs |

## Status
| Part | Status |
|---|---|
| Project setup (Next.js, Tailwind, shadcn/ui) | ✅ |
| Specs and agent docs (OpenSpec, AGENTS.md) | ✅ |
| Branded app shell (logo, colours, header, placeholder pages) | ✅ |
| Login, database, exam generation, review, print | ⏳ |
| Tests, evals, CI, observability | ⏳ |

## Project docs
- [`AGENTS.md`](AGENTS.md): rules and commands for AI coding agents
- [`docs/preppilot-shell.md`](docs/preppilot-shell.md), [`docs/preppilot-slice.md`](docs/preppilot-slice.md), [`docs/preppilot-next.md`](docs/preppilot-next.md): what gets built, and what doesn't
- `openspec/`: specs and change proposals
