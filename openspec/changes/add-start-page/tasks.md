# Tasks

## 1. Start page at `/`

- [x] 1.1 Group the pages into `(app)` and `(public)`, each with its own header; verify all sign-in flows and addresses still work and the simple header has no links that need an account
- [x] 1.2 Show the internal page `welcome` at `/` for signed-out visitors; verify `/` signed out and signed in, `/welcome`, `/exams/new` signed out, and `/` after signing out
- [x] 1.3 Build the start page with texts in both languages; verify the order of the parts and that nothing calls the app a demo
- [x] 1.4 Add the card with "Sign in" and "Create account"; verify sign-in shows "My exams", a wrong password shows the message in the card, and the start button selects "Create account"

## 2. Effects

- [x] 2.1 Add the drawing with its animations, the pencil-plane and the pause button; verify pause and continue
- [x] 2.2 Add the underline, the sections that slide in, the page fade-in and the hover effects; verify everything is visible with reduced motion and without support for scroll animations
- [x] 2.3 Check phone (375 pixels), tablet and desktop in both languages, keyboard use and text contrast; verify nothing scrolls sideways
- [x] 2.4 STOP: the owner looks at the start page and its texts in both languages

## 3. Finish

- [x] 3.1 Update the README (what opens at `/`); run lint, tests, build and `openspec validate --all --strict --no-interactive`; verify all pass
- [ ] 3.2 Owner: open the PR; check the start page and sign-in on the Preview, then merge
