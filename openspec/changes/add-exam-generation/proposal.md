# Proposal: Create a practice exam

## Why

PrepPilot's main promise is still missing: parents can sign in, but "New exam" is an empty page. This change lets a parent choose class, subject and topics and get a saved practice exam with questions and answers.

## What Changes

- "New exam" becomes a form: class, subject, topics, difficulty, number of questions (5 to 20) and exam language.
- Submitting it creates the questions, saves the exam as a draft and opens it.
- The exam page shows all questions with their answers and reminds the parent to check them. It is read-only for now.
- "My exams" lists the parent's exams, newest first, with class, subject, topics, version and a "Draft" or "Approved" badge. The drawing stays for parents without exams.
- Questions come from demo mode: sample questions in the right number and language, clearly marked as samples, at no cost. Real AI questions follow in their own change and use the same checks.

## Capabilities

### New Capabilities

- `exam-generation`: the form, its rules, creating the questions and saving the exam.
- `exam-overview`: the list on "My exams" and the page of one exam.

### Modified Capabilities

- `app-shell`: "My exams" and "New exam" are no longer placeholder pages.

## Impact

- Pages: `/`, `/exams/new`, new `/exams/[id]`; new server address `/api/generate`; new `lib/ai.js`; texts in English and German.
- Settings: `AI_MODE=demo` is added to `.env.example`.
- Data: uses the existing tables. No database change and no new packages.
- Not included: real AI questions, editing, approving, new versions, printing, deleting an exam, daily limits.
