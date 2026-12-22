# Spec Delta

## MODIFIED Requirements

### Requirement: Sticky header navigation
Every page SHALL show a header with the nav links "My exams" (`/`) and "New exam" (`/exams/new`), an account link (`/account`) and a language switch "EN | DE" that marks the current language. The header SHALL stay visible at the top while the page scrolls. It SHALL fit on a phone screen 375 pixels wide in both languages.

#### Scenario: Navigate to New exam
- **WHEN** a visitor clicks "New exam" in the header
- **THEN** the "New exam" page at `/exams/new` opens and the header is still shown

#### Scenario: Navigate to Account
- **WHEN** a visitor clicks the account link in the header
- **THEN** the "Account" page at `/account` opens

#### Scenario: Header stays visible while scrolling
- **WHEN** a page is taller than the window and the visitor scrolls down
- **THEN** the header remains visible at the top of the window

#### Scenario: Current language is marked
- **WHEN** a page is shown in German
- **THEN** "DE" is marked as the current language in the switch, also for screen readers

#### Scenario: Header on a phone
- **WHEN** a page is opened on a screen 375 pixels wide, in English or German
- **THEN** every link and the language switch are visible and the page does not scroll sideways
