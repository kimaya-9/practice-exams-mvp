# Tasks

## 1. Rules, sample questions and saving

- [x] 1.1 Add `lib/exam.js` with the allowed values and the check of a request; test 4, 5, 20 and 21 questions, missing and too long values, and tidied topics
- [x] 1.2 Add `lib/ai.js` with demo mode and the check of the result; test the number, both languages, the sample mark, an unusable result and an unavailable mode; add `AI_MODE=demo` to `.env.example`
- [x] 1.3 Add `/api/generate`; verify 401 without login, 400 for invalid values, a saved draft with the right owner, and that nothing remains when saving questions fails

## 2. Pages

- [x] 2.1 Build the form in both languages; verify messages, kept entries, the waiting state and that a double click creates one exam
- [x] 2.2 Build the exam page; verify the order, the reminder, HTML shown as text, and "not found" for a wrong address
- [x] 2.3 Show the list on "My exams"; verify with exams, without exams and when loading fails

## 3. Finish

- [x] 3.1 Verify with two accounts that one parent cannot see or open the other's exam
- [x] 3.2 Check phone (375 pixels) and desktop in both languages and keyboard use; verify no text is missing in English or German
- [x] 3.3 Update the README and the order of the changes in `docs/preppilot-slice.md`; run lint, tests, build and `openspec validate --all --strict --no-interactive`; verify all pass
- [x] 3.4 STOP: the owner creates an exam in English and one in German
- [ ] 3.5 Owner: open the PR, check it on the Preview, then merge
