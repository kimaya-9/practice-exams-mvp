# Proposal

## Why

PrepPilot is made for parents in Germany, but every page is in English. Parents should be able to use the app in German or English. Doing this before exam creation means every new page is built in both languages from the start, instead of being translated later.

## What Changes

- An **EN | DE** switch in the header of every page, also before signing in.
- The first visit follows the browser's language: German for German browsers, English for all others. After that, the app remembers the parent's choice on that device.
- All texts are available in both languages: pages, buttons, form labels, error messages, browser tab titles and texts for screen readers.
- A "page not found" page in both languages.
- The header fits on a phone in both languages.
- Page addresses stay the same (`/login`, not `/de/login`), so existing links and reset emails keep working.
- Not included: other languages, the language of the exams themselves (that is its own setting on each exam), the emails Supabase sends, saving the language in the parent's account, new dependencies, database changes.

## Capabilities

### New Capabilities
- `app-language`: which languages the app offers, how the language is chosen, switched and remembered, and what has to be translated.

### Modified Capabilities
- `app-shell`: the header also contains the language switch and has to fit on a phone.

## Impact

- **Code:** the page files move from `app/` to `app/[lang]/`; `proxy.js` chooses the language; new `lib/language.js` and `lib/texts/` (one file per language); all pages, forms and server actions take their texts from there.
- **Addresses:** no changes. `/api/health` and `/auth/confirm` are not affected.
- **Cookie:** one new cookie, `lang`, that holds only "en" or "de".
- **Database, settings, dependencies:** no changes.
- **Later changes:** every new text has to be added in both languages; a test fails if one is missing.
