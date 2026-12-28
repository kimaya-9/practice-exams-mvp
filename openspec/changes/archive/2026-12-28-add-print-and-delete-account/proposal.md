# Proposal: Print exams and delete the account

## Why

A parent can approve an exam but cannot give it to their child on paper, which is what the app is for. Parents also cannot remove their account and their data themselves.

## What Changes

- **Print view:** an approved exam gets a page with two sheets: the question paper with room for name, date and answers, and the answer sheet for the parent.
- **Print separately:** one button prints the question paper, another one the answer sheet, so the answers never land on the back of the child's paper.
- **Only when approved:** the print view of a draft shows no questions and asks the parent to approve the exam first.
- **Way to it:** a print button in the message "Exam approved" and on the page of an approved exam.
- **Delete my account:** a section on the account page. After a warning and the current password, the account and all exams are deleted for good.
- **Demo account:** the shared demo account cannot be deleted, like its name and password cannot be changed.
- **Clear messages and password rule:** each problem at sign-up and sign-in has its own message. New passwords need 8 characters with a letter, a number and a special character. Passwords from before keep working.
- **Progress bar:** Set up, Generate, Review & edit, Approve, Print. It shows where the parent is, from "New exam" to the print view. This is the last part and can be left out if time gets short.

## Capabilities

### New Capabilities

- `exam-print`: the question paper and the answer sheet of an approved exam.
- `account-deletion`: a parent deletes their own account with all data.
- `exam-progress`: the bar with the five steps from the form to the paper.

### Modified Capabilities

- `exam-generation`: the form fits a laptop screen; the boxes "What happens next" are replaced by the progress bar.
- `exam-review`: the message after approving offers printing.
- `app-shell`: the way back from the print view.
- `user-auth`: the account page contains deleting the account; own messages and the rule for new passwords.
- `parent-profile`: the demo account cannot be deleted; the rule for new passwords.

## Impact

- Code: a new page below the page of an exam, the account page, one new API route for deleting the account, the message after approving; texts in English and German.
- Database: no change. Deleting a user already deletes their exams and questions.
- Settings: deleting needs `SUPABASE_SECRET_KEY` on the server, locally and on Vercel. It is already in the list of settings.
- No new packages, no cost.
- Not included: an own PDF download (the browser's print window can save a PDF), choosing the layout or the space for answers, printing several exams at once, exporting data before deleting, bringing back a deleted account, real AI questions.
