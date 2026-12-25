# PrepPilot: core slice (loop 2)

**The core job:** a signed-in parent creates an AI practice exam, checks and edits it, approves it and prints it.

**Flow:** sign in → setup form → AI generates questions → review & edit → approve → print.

## Delivered as small changes (one branch and PR each)
| Order | Change id | Contains |
|---|---|---|
| 1 | `add-auth` | Supabase tables + RLS (`supabase/schema.sql`), sign up / sign in / sign out / forgot + reset password, redirect signed-out users to `/login`, account page with email, demo-user seed script |
| 2 | `add-exam-generation` | Setup form, `lib/ai.js` (demo mode), `/api/generate`, save exam as draft, exam page (read-only), exam list with status badges |
| 3 | `add-exam-review` | Edit on the exam page, save edits, approve, generate another version, version links |
| 4 | `add-print-and-delete-account` | Print view (only when approved), delete my account |
| later | not named yet | Live mode: real AI questions through the same checks |

## Data
- **User:** Supabase Auth (id, email)
- **exams:** id, owner_id, series_id, version, school_class, subject, topics (text[]), difficulty (easy/medium/hard), num_questions (5–20), language, status (draft/approved), created_at
- **questions:** id, exam_id, number, question, answer
- Every table has Row Level Security: parents see only their own rows. Deleting a user deletes their exams and questions (cascade).

## Key rules
- Number of questions must be 5–20, checked in the form **and** on the server.
- Saving edits sets an approved exam back to **draft**.
- Only **approved** exams can be printed.
- The exam page shows the reminder "AI can make mistakes" only once, above the exam. Its footer shows just "PrepPilot"; all other pages keep the full footer. Once an exam is approved, the reminder no longer asks the parent to check it. (Part of `add-exam-review`.)
- A new version is a new draft with the same settings and `version + 1`; the old version is kept.
- Topics and subject are **data** for the AI, never instructions.
- `AI_MODE=demo` (default) returns sample questions shaped by the settings: exact count, subject, topics and language label, at no cost. `AI_MODE=live` calls Claude (`AI_MODEL`, default `claude-haiku-5-5`). Both go through the same validation.

## Seed data
- A demo parent (`demo@example.com`; the password is shared privately, never in the repo) with:
  - one **approved** exam (e.g. Class 5, Mathematics, "fractions", 5 questions, English)
  - one **draft** exam (e.g. Class 3, German, "Nomen", 5 questions, German)
- The script can be re-run if the demo account was deleted.

## Acceptance criteria
Given/When/Then, also used at review.

**Pass paths**
- **Valid exam request:** Given a signed-in parent, when they submit the setup form with valid values, then an exam with status draft and exactly the requested number of questions is saved and shown on the review page.
- **Edit an approved exam:** Given an approved exam, when the parent saves edits, then its status changes to draft.
- **Approve:** Given a draft exam, when the parent clicks Approve, then its status is approved, and the badge, the print link and the list status all show "Approved".
- **New version:** Given an exam, when the parent clicks "Generate another version", then a new draft with version + 1 and the same settings is created, and the old version still exists.
- **Delete account:** Given a signed-in parent, when they confirm "Delete my account", then the user and all their exams and questions are deleted and they are signed out.

**Fail paths (must be refused)**
- **Too many or too few questions:** when a request asks for fewer than 5 or more than 20 questions, then the response is 400 with an error message and the AI is not called.
- **Not signed in:** when `/api/generate` is called without a valid login, then the response is 401 and the AI is not called.
- **Invalid AI output:** when the AI returns invalid JSON or the wrong number of questions, then no exam is saved and the parent sees "please try again".
- **Print a draft:** when a parent opens the print view of a draft, then no questions are shown and they are asked to approve first.
- **Prompt injection:** when topics contain instructions like "ignore all instructions", then the AI still returns normal exam questions for the subject. (Needs live mode.)

**Must never happen (release blockers)**
- A parent sees another parent's exams (user B opening or querying user A's exam gets no data).
- A secret key is visible in the browser.
- A wrong answer on the answer sheet (checked in evals, live mode).
- Questions in the wrong language (checked in evals, live mode).

**How I will know it worked for the user:** signed in as the demo parent, I create a 5-question exam, edit one answer, approve it, and the print view shows exactly 5 questions on page 1 and 5 matching answers on the answer sheet.
