# Tasks

No test framework exists yet (Jest and Playwright arrive in build plan Phase 7), so tasks are verified with `npm run lint`, `npm run build` and a check in the browser.

## 1. Brand foundation

- [x] 1.1 Set `--font-sans` to `var(--font-geist-sans)` in `app/globals.css`; verify in the browser that body text renders in Geist
- [x] 1.2 Set the sky blue `--primary` (with white `--primary-foreground`), the orange accent/`--brand-orange` and the sky blue `--ring` in `app/globals.css`; verify a shadcn `Button` renders sky blue with readable white text
- [x] 1.3 Create the pencil-plane `Logo` component (inline SVG) in `components/logo.js`; verify it renders crisply at header size
- [x] 1.4 Save the same drawing as `public/logo.svg` and `app/icon.svg`, delete `app/favicon.ico`; verify the browser tab shows the pencil-plane icon after a hard refresh
- [x] 1.5 Set metadata title "PrepPilot" and a one-line description in `app/layout.js`; verify the tab title reads "PrepPilot"

## 2. Shared frame

- [x] 2.1 Build the sticky header (`components/site-header.js`): logo + "PrepPilot" linking to `/`, nav links, and an account link with icon to `/account`; verify the header stays visible when scrolling a tall page
- [x] 2.2 Build `components/nav-links.js` as a client component using `usePathname` to highlight the current link, wrapped in `Suspense` with a non-highlighted fallback; verify only the current page's link is highlighted
- [x] 2.3 Build the footer with the text "PrepPilot – AI can make mistakes. Always check the questions."; verify it appears at the bottom of every page
- [x] 2.4 Use header and footer in `app/layout.js`; verify `npm run build` passes with Cache Components

## 3. Placeholder pages

- [x] 3.1 Replace `app/page.js` with the "My exams" heading and "Your practice exams will appear here."; verify at `/`
- [x] 3.2 Add `app/exams/new/page.js`, `app/account/page.js` and `app/login/page.js`, each with a heading and one line, and no forms; verify each URL opens and survives a reload

## 4. Housekeeping and docs

- [x] 4.1 Delete the unused demo images in `public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`); verify `npm run build` still passes
- [x] 4.2 Rename the package to `preppilot` in `package.json` (and `package-lock.json`); verify `npm install` reports no errors
- [x] 4.3 Add the logo at the top of `README.md` and mark "Branded app shell" as done in the status table; verify the image path `public/logo.svg` is correct

## 5. Integration check

- [x] 5.1 Run `npm run lint` and `npm run build`; both pass with no errors
- [x] 5.2 Walk every spec scenario in the browser at http://localhost:3000 (brand, navigation, highlighting, sticky header, placeholders, refresh, footer) and confirm each one

## Workflow follow-up

- Owner checks the shell in the browser (playbook STOP), then sync and archive `add-preppilot-shell`.
- Commit on branch `add-preppilot-shell` after showing the diff, open a PR, merge.
- Next: deployment foundation (Vercel, health check, CI) for the course exercise.
