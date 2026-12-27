# Proposal: Check, edit and approve exams

## Why

A parent can create an exam but cannot correct a wrong answer or say "this one is ready". Another paper on the same topic is not possible either, and nothing shows which paper comes first. With every version the list gets longer, and nothing can be removed from it.

## What Changes

- **Edit:** a button on the exam page turns the questions and answers into text fields. The parent saves or cancels.
- **Bring back the original:** the app keeps the first text of every question, marks changed questions, and a tick box at each changed field switches between the change and the original.
- **Approve:** a button marks a checked exam as approved and leads back to "My exams", where a clear message says so. Changing an approved exam makes it a draft again.
- **Create another version:** a new draft with the same settings and other questions. The app numbers it Version 2, Version 3 and so on, and the earlier versions stay.
- **Order:** versions of the same exam stand together in "My exams", and the exam page links to the other versions.
- **Delete:** a bin next to every version in "My exams" deletes it after a question. The other versions stay.
- **Pages:** "My exams" shows 10 exams per page, with arrows to go forward and back.
- **More sample questions:** 15 instead of 5 kinds per language, such as fill in the gap, true or false, multiple choice and find the mistake.
- **Way back:** pages below another one start with an arrow back.
- **Reminder only once:** the exam page shows "AI can make mistakes" above a draft and only "PrepPilot" in the footer.

## Capabilities

### New Capabilities

- `exam-review`: editing and approving an exam.
- `exam-versions`: another version of an exam, the numbers and the links between versions.

### Modified Capabilities

- `exam-overview`: versions stand together in the list; deleting; 10 exams per page; the reminder depends on the status.
- `exam-generation`: more kinds of sample questions.
- `app-shell`: shorter footer on the exam page; the arrow back.

## Impact

- Code: the exam page and its parts, the list, `/api/generate`, the sample questions in `lib/ai.js`; texts in English and German.
- Database: two new columns for the original text, and one new rule, so a version number cannot exist twice. The owner runs `supabase/schema.sql` in Supabase after part 1 and part 3; no existing exam changes.
- No new packages, no cost.
- Not included: printing (next change), adding, removing or moving questions, changing the settings of an exam, bringing back a deleted exam, an own order across different topics, real AI questions.
