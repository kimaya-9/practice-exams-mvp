# Design: Print exams and delete the account

## Context

Every exam has a status, and a rule in the database sets it back to draft when a text changes. Row Level Security limits parents to their own exams. Deleting a user in Supabase already deletes their exams and questions, but only the secret key may delete a user. That key is used by the script for the demo data so far, never by the app.

## Goals / Non-Goals

**Goals:** clean A4 pages from every current browser; answers never on the child's paper; deleting is safe against accidents, children and other websites.

**Non-Goals:** files made by the server; preventing a parent from printing another page of the app with the browser; a waiting time before an account is deleted.

## Decisions

**1. A normal page with print styles, not a PDF.** The browser's print window prints or saves a PDF. A PDF library would be a new package with its own fonts and layout. The page is `app/[lang]/(app)/exams/[id]/print/page.js`; header, footer and buttons are hidden on paper with Tailwind's `print:` styles.

**2. Two print buttons.** With one button for everything, a printer that prints on both sides could put the first answers on the back of the last question page. Starting the answers on an odd page is not supported reliably by browsers. The button marks the wanted sheet, opens the print window and removes the mark afterwards. With Ctrl+P both sheets come out, separated by a page break.

The page declares its own, empty edges for the paper (`@page`). Edge then leaves out its date, title and address.

The faint name is a picture in the background of a fixed element, which the browser repeats on every page. The print window already has a check box for backgrounds, so the app needs no own one.

**3. The status is checked on the server.** For a draft, the page loads only the status, not the questions, so they are not in the page source either. Hiding them in the browser was rejected.

**4. The sheets use the language of the exam.** The paper is for the child, so an exam in German says "Datum" even if the parent uses the app in English. The texts of both languages already exist in `lib/texts`, so the page reads the labels from the language of the exam.

**5. The same space under every question.** Two lines per question fit most answers. A choice per question would need a new setting or a guess about the kind of question.

**6. Deleting uses `/api/delete-account`.** This follows the project rule for API routes. The logic is in `lib/delete-account.js`, so it can be tested with a pretend Supabase. It accepts only JSON, like `/api/generate`, so other websites cannot send it. The order is: login, demo account, password, delete, remove the login cookies. The id comes from the checked login, never from the request.

**7. The current password is the confirmation.** The app is used on family computers, so a simple "Yes" is not enough. Typing a word such as DELETE was rejected: a child can do that too. The check already exists for changing the password and moves into its own file for both.

**8. The secret key gets its own file, `lib/supabase/admin.js`.** It is imported only by the API route and marked `server-only`, so the build fails if browser code ever uses it. If the key is missing, the answer is "not available", and the log names only the missing setting.

**9. The message after deleting uses the existing way.** `/login?reason=deleted` works like `reason=idle`: the page knows the word and shows its own text.

**10. The step in the progress bar comes from the status.** A small function gives the current step for the form, a draft and an approved exam; nothing new is stored. "Approve" is never the current step: a parent checks a draft and approves it with one click, so it changes from next to finished. The app cannot know whether paper came out of the printer, so "Print" stays the current step. The steps are not links, because a parent cannot jump ahead.

**11. The boxes "What happens next" on "New exam" are removed.** Together with the bar they said the same thing twice, and without them the form fits a laptop screen. Decided by the owner at the STOP of part 3.

**12. PrepPilot checks the entries, not the browser.** The browser's own hints use the language of the browser. The forms turn them off, and the server sends the texts of the app. The rule is in `lib/password.js`, used by the list under the field and by the server.

**13. Signing in does not say "this email has no account".** Supabase gives the same answer for a wrong password and an unknown email, so strangers cannot find out who has an account. Sign-up does say that an account exists, because a parent could not continue otherwise.

## Risks / Trade-offs

- The secret key could delete any user → it is used in one place, with the id from the checked login; tests cover foreign ids and missing logins.
- A login on another device can stay valid for up to an hour after deleting → it finds no exams, and the database refuses new ones without an owner.
- The user is deleted, but removing the cookies fails → the next page finds no valid login and shows the sign-in page.
- A browser may still add its own date and address at the edge of the paper, e.g. an older one → the README says where to switch it off.
- The app has no choice between color and black and white → the print window offers it for color printers; the sheets stay readable without color.
- Printing looks different in each browser → checked in Chrome or Edge and in Firefox.
- The bar needs height on the exam page → it is one low row; the check with 10 questions at 1280 by 720 pixels decides.
- Little time is left → the bar is the last part. Parts 1 and 2 can be merged without it.

## Migration Plan

1. The owner checks on Vercel that `SUPABASE_SECRET_KEY` exists for Production and Preview.
2. Merge; the live site updates by itself. No database change.

Rollback: revert the pull request. Deleted accounts cannot be brought back.
