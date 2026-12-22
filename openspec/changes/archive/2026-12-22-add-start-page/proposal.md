# Proposal

## Why

Someone who opens PrepPilot for the first time lands on a bare sign-in form and learns nothing about what the app does or why parents can trust it. A warm start page explains the idea in a few seconds.

## What Changes

- Signed-out visitors who open `/` see a **start page** instead of being sent to `/login`. Signed-in parents still see "My exams" there.
- The start page has: a headline with the drawing of a parent and child at the table, three steps, "A helping hand. Not a replacement for yours.", and a card to sign in or create an account.
- **Gentle animations:** the pencil in the drawing writes, the star twinkles, notes float, the PrepPilot pencil-plane flies in, the headline underline draws itself, and sections slide in while scrolling. A pause button stops them, and visitors who asked their device for less motion see a still page.
- Cards and buttons react softly to the mouse, and pages fade in, in the whole app.
- Pages for signed-out visitors get a simpler header without "My exams", "New exam" and "Account", which they cannot open anyway.
- Everything in German and English.
- Not included: new pictures, videos or animation libraries, a new logo, prices or legal pages, exam creation itself.

## Capabilities

### New Capabilities
- `start-page`: what signed-out visitors see at `/`, how they start from there, and how its animations behave.

### Modified Capabilities
- `user-auth`: `/` no longer requires signing in; it shows the start page to signed-out visitors.
- `app-shell`: signed-out visitors get a simpler header; the logo leads to the start page for them.

## Impact

- **Code:** new start page and drawing components; `proxy.js` (what `/` shows); the pages are grouped into signed-in and public ones, each with its own header; `lib/texts/`; `app/globals.css`.
- **Addresses:** none change.
- **Database, settings, dependencies:** no changes.
