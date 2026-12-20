# Design

## Context

- The project is Next.js 16 (App Router, JavaScript) with **Cache Components enabled**: routes are prerendered as much as possible, so client hooks that read the URL can need a `Suspense` boundary.
- shadcn/ui is initialised (style `base-nova`, CSS variables in `app/globals.css`, neutral grey palette). Only `components/ui/button.jsx` exists.
- `app/layout.js` loads Geist as `--font-geist-sans`, but `globals.css` maps Tailwind's `--font-sans` to itself (`var(--font-sans)`) after the shadcn init, so Geist is probably not applied.
- See proposal.md for scope; see `specs/app-shell/spec.md` for the required behaviour.

## Goals / Non-Goals

**Goals:**
- One shared layout so every current and future page gets the header and footer automatically.
- Brand colours defined once, as theme variables, so shadcn/ui components pick them up.
- Keep almost everything as server components; only the part that needs the URL runs in the browser.

**Non-Goals:**
- Dark mode styling, mobile menu, animations, a final polished logo.

## Decisions

1. **Header and footer live in `app/layout.js`.** The root layout wraps every route, so pages only render their own content. *Alternative:* importing a header in every page, which is easy to forget and duplicates code.

2. **Active-link highlighting in a small client component (`components/nav-links.js`) wrapped in `<Suspense>`.** It uses `usePathname()` from `next/navigation`. Today all routes are static, so no boundary is strictly needed. But later routes such as `/exams/[id]` have dynamic params, and with Cache Components `usePathname` would then suspend and fail the build. The fallback renders the same links without highlighting. *Alternative:* highlighting in each page, which spreads nav logic across files.

3. **Brand colours as shadcn theme variables in `globals.css`.**
   - `--primary` becomes sky blue (about `#0EA5E9`, oklch ≈ `0.68 0.15 237`) with white text.
   - `--accent` becomes a light orange tint, and a new `--brand-orange` (about `#F97316`) is used for the logo wings and small highlights.
   - `--ring` uses sky blue for focus outlines.
   - Exact values are tuned by eye during apply; contrast of white on sky blue is checked so buttons stay readable.
   - *Alternative:* hard-coded Tailwind colour classes everywhere, which makes rebranding painful.

4. **Fix the font mapping:** set `--font-sans: var(--font-geist-sans)` in the `@theme` block so the whole app uses Geist.

5. **Logo as one SVG design used in three places:**
   - a `Logo` React component with inline SVG for the header, so it is crisp and can use theme colours
   - `public/logo.svg` for the README
   - `app/icon.svg` for the favicon (the Next.js `icon` file convention supports `.svg`)

   The default `app/favicon.ico` is removed so it does not override the new icon. The drawing is simple: a sky-blue pencil body with an orange wing shape and a dark tip. *Alternative:* a PNG logo, which blurs when scaled.

6. **Placeholder pages are plain server components** with an `h1` and a paragraph. The account placeholder in the header is a lucide `UserRound` icon plus the text "Account".

7. **Sticky header via CSS** (`sticky top-0 z-10` with a white background and bottom border). No JavaScript needed.

## Risks / Trade-offs

- [Sky blue with white text can have low contrast] → use a slightly deeper sky blue for `--primary` and check readability by eye; adjust if needed.
- [Hand-drawn SVG logo looks basic] → acceptable for the MVP ("pixel-perfect design" is on the later list); it lives in one component and can be swapped later.
- [Removing `favicon.ico`] → browsers may cache the old icon; a hard refresh shows the new one.
