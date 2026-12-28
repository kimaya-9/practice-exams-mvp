# Tasks

## 1. Print

- [x] 1.1 Add the print view with question paper and answer sheet, labels in the language of the exam; test first: 5 and 20 questions, matching numbers, no answer on the question paper, code in a topic, German exam in the English app
- [x] 1.2 Show no questions for a draft and "not found" for someone else's or an unknown exam; test that the page source of a draft contains no question and no answer
- [x] 1.3 Add the print styles: A4, new page for the answers, no header, footer or buttons, no split question; verify with PDFs of 5, 10 and 20 questions
- [x] 1.4 Add the two print buttons; test that each prints only its sheet and that both are visible again afterwards
- [x] 1.5 Add the button on the page of an approved exam and in the message "Exam approved", and the arrow back; test draft and approved exam, and that the text "will follow soon" is gone in both languages
- [x] 1.6 Describe printing in the README; verify that the described steps work
- [x] 1.7 Leave out the browser's date and title and add the logo; test it, verify with PDFs that ask for the browser's date
- [x] 1.8 Add the faint name in the background of every page; test it, verify with PDFs with and without background graphics
- [x] 1.9 Suggest a clear name for a saved PDF; test it, verify the title of the PDFs
- [x] 1.10 STOP: the owner prints a question paper and an answer sheet

## 2. Delete my account

- [x] 2.1 Move the password check into its own file; verify that the tests for changing the password still pass
- [x] 2.2 Add `lib/supabase/admin.js` for the secret key; verify that the browser files of the build contain neither the key nor its name
- [x] 2.3 Add `/api/delete-account`; test first with a pretend Supabase: deleted, wrong password, signed out, demo account, foreign id in the request, not JSON, missing key, service error
- [x] 2.4 Add the section on the account page with warning, password and "Cancel" in both languages; verify keyboard, phone, wrong password and the demo account
- [x] 2.5 Show the message on the sign-in page after deleting; test that it appears only with this word and that the login cookies are gone
- [x] 2.6 Verify with a new test account and a second account that the first one is deleted and the other one keeps all its exams
- [x] 2.7 Describe deleting and the needed setting in the README; verify that `.env.example` names the setting
- [x] 2.8 Add the rule for new passwords (8 characters, letter, number, special character) with a list that shows what is fulfilled; test sign-up, reset link and account page, and that older passwords still sign in
- [x] 2.9 Give each problem at sign-up and sign-in its own message in both languages; test every known problem, and that signing in does not reveal who has an account
- [x] 2.10 Show a hand over everything clickable; test it and verify it in the browser
- [x] 2.11 STOP: the owner creates a test account with an exam and deletes it

## 3. Progress bar

- [x] 3.1 Add the function for the current step and the bar in both languages; test form, creating, failed, draft and approved
- [x] 3.2 Show the bar on "New exam", the page of an exam and the print view; verify phone, laptop, screen reader names, and that it is not printed
- [x] 3.3 Verify that an exam with 10 sample questions still fits at 1280 by 720 pixels, as a draft and approved
- [x] 3.4 STOP: the owner looks at the bar and decides whether the boxes "What happens next" stay: they are removed
- [x] 3.5 Make "New exam" fit a laptop screen without scrolling; verify empty, filled and with messages in both languages

## 4. Finish

- [x] 4.1 Go through the whole way as the demo parent: create 5 questions, edit one answer, approve, print view with 5 questions and the 5 matching answers
- [x] 4.2 Update the status in the README; run lint, tests, build and `openspec validate --all --strict --no-interactive`; verify all pass
- [x] 4.3 Review the changes for bugs, above all the deletion; verify that each finding is fixed or explained
- [x] 4.4 Owner: check `SUPABASE_SECRET_KEY` on Vercel, open the PR, check the Preview, then merge
