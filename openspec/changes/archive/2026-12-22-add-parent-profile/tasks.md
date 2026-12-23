# Tasks

## 1. Names and greeting

- [x] 1.1 Add optional first and last name to the sign-up form (both places) and check them on the server; verify sign-up with, without and with a too long name, and that names stay filled in after an error
- [x] 1.2 Add the greeting, the "New exam" button and the small drawing to "My exams"; test the hours 4, 5, 11, 12, 17 and 18, and verify with and without a name in both languages

## 2. Name and password on the account page

- [x] 2.1 Turn `/account` into cards and add the name form; verify the greeting changes after saving
- [x] 2.2 Add the password form with the current password; verify a wrong current password, the same password, a short one, and that other devices are signed out
- [x] 2.3 Allow `/reset-password` only after a reset link, with a regression test; verify the reset by email still works
- [x] 2.4 Protect the demo account; verify that the server refuses changes, not only the page

## 3. Finish

- [x] 3.1 Check phone (375 pixels) and desktop in both languages, keyboard use and reduced motion; verify no text is missing in English or German
- [x] 3.2 Update the README; run lint, tests, build and `openspec validate --all --strict --no-interactive`; verify all pass
- [x] 3.3 STOP: the owner looks at the sign-up form, the greeting and the settings
- [x] 3.4 Owner: open the PR, check it on the Preview, then merge
