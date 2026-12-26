# Tasks

## 1. Edit

- [x] 1.1 Add the rules for edited questions (1 to 500 characters, only existing numbers, only changed ones) for form and server; test them first, also with empty, too long and invented entries
- [x] 1.2 Add the server action that saves the changes; test with a pretend database: saved, refused, signed out, someone else's exam, database error
- [x] 1.3 Add "Edit", "Save" and "Cancel" to the exam page in both languages, with marked fields and the note for approved exams; verify with keyboard, on phone and desktop
- [x] 1.4 Keep typed text: messages when saving fails, the question before leaving, typing counts as use; test the last one with a pretend clock
- [x] 1.5 Keep the original text in the database; test the rule in a separate test database: first change, second change, restored, someone else's exam
- [x] 1.6 Show "Changed" and a tick box per changed field in both languages; test saved and unsaved changes
- [x] 1.7 Make the text of the question paper a little smaller; verify that 10 questions still fit on one screen
- [x] 1.8 STOP: the owner runs `supabase/schema.sql`, corrects an answer and restores it

## 2. Approve

- [x] 2.1 Add the server action and the button "Approve"; test draft, approved, missing questions, signed out and someone else's exam
- [x] 2.2 Show the message with the next step; verify that it appears only right after approving and that the list shows "Approved"
- [x] 2.3 Show the reminder only above drafts and the short footer on the exam page; verify both in both languages
- [x] 2.4 Open "My exams" after approving and show the message there; test a draft, an unknown exam and a failed approval
- [x] 2.5 STOP: the owner approves an exam, changes it and approves it again

## 3. More versions

- [x] 3.1 Add the unique index to `supabase/schema.sql`; the owner runs it in Supabase; verify that a second "Version 2" is refused
- [x] 3.2 Add 10 kinds of sample questions per language and the start by version; test number, language, marking and that Versions 1 and 2 differ
- [x] 3.3 Let `/api/generate` create another version from an id; test the settings, the number, a number that is taken, signed out and someone else's exam
- [x] 3.4 Add the button and the links between versions, and group the versions in "My exams"; test the order and a double click
- [x] 3.5 STOP: the owner creates Version 2 and 3 and looks at the list

## 4. Delete and pages

- [x] 4.1 Add the server action that deletes one version; test deleted, already gone, signed out, database error, and someone else's exam in a separate test database
- [x] 4.2 Add the bin and the confirmation in both languages; verify cancelling, a failed deletion, keyboard and phone
- [x] 4.3 Show 10 exams per page with arrows; test 0, 10, 11 and 25 exams, page numbers that do not exist, and deleting the last exam of a page
- [x] 4.4 Add the arrow back to the exam page, "New exam", "Account", signing in, signing up and "Forgot password"; verify the targets and that 10 questions still fit on one screen
- [x] 4.5 STOP: the owner deletes a version and looks at a second page

## 5. Finish

- [x] 5.1 Verify with two accounts that a parent cannot edit, approve, copy or delete someone else's exam
- [x] 5.2 Verify that an exam with 10 sample questions still fits on one screen, also with the new kinds and buttons
- [x] 5.3 Update the README; run lint, tests, build and `openspec validate --all --strict --no-interactive`; verify all pass
- [x] 5.4 Review the changes for bugs; verify that each finding is fixed or explained
- [x] 5.5 Fix three findings of the review on the pull request (approving a text that was changed in another tab, typing after hours in another tab, same questions after a number was taken); verify each with a regression test
- [ ] 5.6 Owner: open the PR, check it on the Preview, then merge
