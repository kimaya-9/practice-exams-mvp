# Tasks

## 1. Rule and sign-out

- [x] 1.1 Add `lib/last-use.js` with the 5-hour rule; test first: 4 hours, exactly 5 hours, 6 hours, missing, unreadable and future time, and renewing at most once a minute
- [x] 1.2 Use the rule in `proxy.js`: renew, sign out on this device, delete the time without a login, and no redirect for `/api/`; test each case, also that the login cookies are gone when Supabase cannot be reached
- [x] 1.3 Delete the stored time in `/auth/confirm` only after a valid link; test a valid and an invalid link

## 2. What the parent sees

- [x] 2.1 Show the explanation on `/login` in both languages; verify it appears only after an automatic sign-out, and that signing in opens the wanted page
- [x] 2.2 Add the component for pages left open; verify with a shortened time that an open exam changes to `/login`, and that a second tab in use keeps the parent signed in

## 3. Finish

- [x] 3.1 Verify in the browser with a shortened time that is not committed: page, start address, new exam form, signing in again, normal sign-out; phone and desktop
- [x] 3.2 Update the README and the list of changes in `AGENTS.md`; run lint, tests, build and `openspec validate --all --strict --no-interactive`; verify all pass
- [x] 3.3 Review the changes for bugs, because they affect every login; verify that each finding is fixed or explained
- [x] 3.4 STOP: the owner tries the sign-out and reads the explanation in both languages
- [x] 3.5 Owner: open the PR, check signing in on the Preview, then merge
