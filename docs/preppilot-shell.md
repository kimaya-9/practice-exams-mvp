# PrepPilot: shell (loop 1)

**Change id:** `add-preppilot-shell`
**Goal:** an empty, branded app frame that runs locally. No features.

## What the shell contains
- **Brand**
  - Name: PrepPilot
  - Logo: pencil plane (a pencil with wings) as a small inline SVG, next to the text "PrepPilot"
  - Colours: sky blue (main) and orange (accent), set as theme colours in `app/globals.css` so shadcn/ui components use them
  - Font: Geist (already set up by Next.js)
  - Browser tab title "PrepPilot" and the pencil-plane favicon
- **Sticky header** on every page: logo on the left; nav stubs "My exams" and "New exam"; an account placeholder (icon or "Account") on the right
- **Pages as empty placeholders**, each with a heading and one line of text:
  - `/` (My exams): "Your practice exams will appear here."
  - `/exams/new` (New exam)
  - `/account` (Account)
  - `/login` (Sign in)
- A simple footer line: "PrepPilot – AI can make mistakes. Always check the questions."

## Not in the shell
- No login logic, no database, no AI, no forms that do anything
- No real data: lists are empty
- No polish beyond the brand (see `preppilot-next.md`)

## Done when
- `npm run dev` shows the PrepPilot header with logo, colours and Geist font
- Clicking each nav stub opens its placeholder page; the header stays on top while scrolling
- The page survives a browser refresh
- `npm run lint` and `npm run build` pass

**Stop when it runs.** Then I check it in the browser before loop 2 starts.
