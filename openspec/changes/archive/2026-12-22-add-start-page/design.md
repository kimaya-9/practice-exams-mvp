# Design

## Context

`proxy.js` knows whether a visitor is signed in and already rewrites every page to its language folder. The header sits in the root layout, which does not know who is signed in. The drawing is a small SVG (about 4.5 KB), so it can be animated part by part.

## Goals / Non-Goals

**Goals:**
- The start page appears as fast as the other pages (prerendered per language).
- Warm and friendly, but clearly PrepPilot.
- Animations that work without a library.

**Non-Goals:**
- Redesigning the signed-in pages beyond small hover and fade effects.

## Decisions

**1. Same address, two pages.** For signed-out visitors, `proxy.js` rewrites `/` to the internal page `welcome`. Opening `/welcome` directly leads to `/`. *Alternative:* deciding inside the page would read the login there and lose the prepared page.

**2. Two groups of pages.** `app/[lang]/(app)/` holds the signed-in pages with today's header; `app/[lang]/(public)/` holds the start, sign-in and password pages with the simple header. Groups do not change addresses.

**3. The real forms in the card.** The card reuses the existing sign-in and sign-up forms and server actions. Field ids are generated, because Next.js keeps earlier pages hidden in the document and equal ids would mix up the labels. After signing in from `/`, the address stays `/`, so the page has to load again to show "My exams"; this is tested first, because a similar case showed an old page during the language switch.

**4. Everything in PrepPilot colours.** Logo, sky-blue buttons and links, orange accents and the Geist font stay. The background stays white like in the rest of the app; the start page gets navy headings. The drawing uses the same sky blue and orange; only skin, hair and wood keep natural colours. The colours are variables, so they can be changed in one place.

**5. Animations in CSS only.** Keyframes for the drawing, `animation-timeline: view()` for sections while scrolling, wrapped in `@supports` so other browsers simply show everything. All motion sits inside `prefers-reduced-motion: no-preference`. The pause button switches one class on the drawing.

**6. German wording: "Sie" and "Übungstest",** as in the rest of the app.

## Risks / Trade-offs

- [Moving pages into groups breaks sign-in or redirects] → Move first, then repeat the sign-in checks from the language switch.
- [A signed-in parent sees the start page, or the other way round, from the browser's memory] → Tested with sign-in, sign-out and the back button; no exam data is ever part of the start page.
- [The page promises exam creation before it exists] → The "New exam" page says what is coming; exam creation is the next change.
- [Too much motion distracts] → Slow, small movements; the plane flies in once.
