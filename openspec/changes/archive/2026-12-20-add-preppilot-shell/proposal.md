# Proposal

## Why

The app still shows the default Next.js start page, so there is nothing that looks like PrepPilot yet. An empty, branded frame comes first ("shell first, then slice"). Every later feature then lands in a stable look and navigation, and the same frame can be deployed now for the course's deployment exercise.

## What Changes

- Replace the Next.js start page with a PrepPilot frame: brand, sticky header, footer, and four placeholder pages.
- Brand:
  - Name "PrepPilot" as the browser tab title.
  - A pencil-plane logo (a pencil with wings) used in the header, as `public/logo.svg` (also shown at the top of the README) and as the favicon.
  - Theme colours sky blue (main) and orange (accent) for all shadcn/ui components.
  - Geist font.
- Sticky header on every page: logo + "PrepPilot" (links to `/`); nav links "My exams" (`/`) and "New exam" (`/exams/new`); an account placeholder link (`/account`). The current page's nav link is highlighted.
- Placeholder pages, each with a heading and one line of text:
  - `/` My exams
  - `/exams/new` New exam
  - `/account` Account
  - `/login` Sign in
- Footer on every page: "PrepPilot – AI can make mistakes. Always check the questions."
- Housekeeping: `package.json` name becomes `preppilot`; the unused Next.js demo images are removed from `public/`.
- **Out of scope:** login logic, database, AI, forms that submit anything, real data, mobile polish.

## Capabilities

### New Capabilities
- `app-shell`: the branded frame every page shares (brand, header navigation, footer, placeholder routes).

### Modified Capabilities
- None (no existing specs).

## Impact

- **Code:** `app/layout.js`, `app/page.js`, `app/globals.css`, new `app/exams/new/page.js`, `app/account/page.js`, `app/login/page.js`, new header/footer/logo components in `components/`, `app/icon.svg` (favicon), `public/logo.svg`.
- **Removed:** `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`, and the default `app/favicon.ico`.
- **Docs:** `README.md` (logo at the top), `package.json` name.
- **Dependencies:** none new (uses the existing Next.js, Tailwind, shadcn/ui and lucide icons).
- No API, database or security impact.
