# app-language Specification

## Purpose

Lets parents use PrepPilot in German or English: how the language is chosen, switched and remembered, and which texts have to exist in both languages.

## Requirements

### Requirement: Two languages
Every text the app shows SHALL be available in English and German: page texts, buttons, labels, messages, browser tab titles and texts for screen readers. A page SHALL be shown completely in one language and SHALL tell the browser which one it is. Texts quoted in other specs are the English versions; in German the app shows their translation.

#### Scenario: Page in German
- **WHEN** a visitor whose language is German opens `/login`
- **THEN** the header, the form, the footer and the browser tab title are in German
- **AND** the page is marked as German (`<html lang="de">`)

#### Scenario: Error message in German
- **WHEN** a parent whose language is German submits `/login` with a wrong password
- **THEN** the error message is in German and, as in English, does not reveal whether the email has an account

#### Scenario: Unknown address
- **WHEN** a signed-in parent opens an address that does not exist
- **THEN** a "page not found" message in their language is shown with a link to the start page, and the response is HTTP 404

#### Scenario: A translation is missing
- **WHEN** a text exists in only one of the two languages
- **THEN** a regression test fails and names the missing text

### Requirement: Language on the first visit
Until a visitor has chosen a language, the app SHALL use German if the browser's preferred language is German, and English otherwise.

#### Scenario: German browser
- **WHEN** someone with a German browser opens the app for the first time
- **THEN** the app is in German

#### Scenario: Any other browser
- **WHEN** someone whose browser prefers another language, for example French, opens the app for the first time
- **THEN** the app is in English

### Requirement: Switch and remember the language
The visitor SHALL be able to switch the language on every page, signed in or not. The choice SHALL be remembered on that device for one year and SHALL win over the browser's language.

#### Scenario: Switch to German
- **WHEN** a visitor clicks "DE" on `/signup`
- **THEN** the same page is shown in German and the address is still `/signup`

#### Scenario: Choice is remembered
- **WHEN** a visitor with a German browser has chosen "EN" and opens the app again the next day
- **THEN** the app is in English

#### Scenario: Choosing the language already shown
- **WHEN** a visitor whose browser prefers English clicks "EN" and the browser's language later changes to German
- **THEN** the app stays in English

#### Scenario: Choice survives sign-in and sign-out
- **WHEN** a parent has chosen "DE", signs in and later signs out
- **THEN** every page on the way is in German

#### Scenario: Invalid stored language
- **WHEN** the stored language is neither "en" nor "de"
- **THEN** it is ignored and the browser's language decides

### Requirement: Addresses do not depend on the language
Every page SHALL have the same address in both languages.

#### Scenario: Shared link
- **WHEN** a parent using German sends the address of a page to someone using English
- **THEN** the other person sees that page in English

#### Scenario: Reset email
- **WHEN** a parent using German opens the link in a reset email in the same browser
- **THEN** the "Set new password" page opens in German
