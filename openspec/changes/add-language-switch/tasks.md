# Tasks

## 1. Language in the background (nothing looks different yet)

- [x] 1.1 Write tests for `pickLanguage()` (valid cookie, invalid cookie, German, other and missing browser language), then add `lib/language.js`; verify with `node --test`
- [x] 1.2 Move the pages to `app/[lang]/` with `<html lang>` from the address, and let `proxy.js` rewrite after the login check, keeping refreshed login cookies; verify the build prerenders each page for "en" and "de"
- [x] 1.3 Make the nav highlight ignore the language part; verify the right link is highlighted on first load and after a click
- [x] 1.4 Re-check locally: sign in, wrong password, return to `/account`, sign out, protected pages, forgot password, reset page without a link, `/api/health`; verify all behave as before
- [x] 1.5 STOP: show the owner the result before translating

## 2. Texts in both languages

- [x] 2.1 Add `lib/texts/en.js` and `lib/texts/de.js` and a test that both have the same keys and no empty texts; verify the test fails when one text is removed
- [x] 2.2 Use them in the header, footer, all pages, forms, tab titles and screen-reader texts; verify no English text is left on any page in German
- [x] 2.3 Use them in the server actions; verify each error message in both languages, and that sign-in and forgot-password still reveal nothing about accounts
- [x] 2.4 Add the "page not found" page; verify text, link and HTTP 404 in both languages

## 3. Language switch

- [x] 3.1 Add the "EN | DE" switch to the header and store the choice; verify it switches on every page, keeps the address, and survives reload, sign-in and sign-out
- [x] 3.2 Make the header fit on a phone; verify at 375 pixels in both languages, and with the keyboard
- [x] 3.3 STOP: the owner reviews all German texts

## 4. Finish

- [x] 4.1 Add the rule "every text in both languages" to `AGENTS.md` and a short README section; verify both name the text files
- [x] 4.2 Run lint, tests, build and `openspec validate --all --strict --no-interactive`; verify all pass
- [ ] 4.3 Owner: open the PR; verify both languages, sign-in and the switch on the Preview, then merge
