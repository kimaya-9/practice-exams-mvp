# app-shell Specification

## Purpose

The branded frame that every PrepPilot page shares: brand identity, header navigation, footer and the placeholder routes that later features fill in.

## Requirements

### Requirement: Brand identity
Every page SHALL show the PrepPilot brand: the pencil-plane logo next to the name "PrepPilot", sky blue as the main colour and orange as the accent colour. The browser tab SHALL show the title "PrepPilot" and the pencil-plane icon.

#### Scenario: Brand on the start page
- **WHEN** a visitor opens `/`
- **THEN** the header shows the pencil-plane logo and the text "PrepPilot"
- **AND** the browser tab title is "PrepPilot" with the pencil-plane icon

#### Scenario: Logo returns home
- **WHEN** someone on any page clicks the logo or the name "PrepPilot"
- **THEN** `/` opens: "My exams" for a signed-in parent, the start page for a signed-out visitor

### Requirement: Sticky header navigation
Every page for signed-in parents SHALL show a header with the nav links "My exams" (`/`) and "New exam" (`/exams/new`), an account link (`/account`) and a language switch "EN | DE" that marks the current language. The header SHALL stay visible at the top while the page scrolls. It SHALL fit on a phone screen 375 pixels wide in both languages.

#### Scenario: Navigate to New exam
- **WHEN** a signed-in parent clicks "New exam" in the header
- **THEN** the "New exam" page at `/exams/new` opens and the header is still shown

#### Scenario: Navigate to Account
- **WHEN** a signed-in parent clicks the account link in the header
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

### Requirement: Current page is highlighted
The nav link of the page currently open SHALL be visually highlighted, and only that link.

#### Scenario: New exam is highlighted
- **WHEN** the visitor is on `/exams/new`
- **THEN** "New exam" is highlighted and "My exams" is not

### Requirement: AI warning footer
Every page SHALL show the footer text "PrepPilot – AI can make mistakes. Always check the questions."

#### Scenario: Footer on every page
- **WHEN** a visitor opens any of the four pages
- **THEN** the footer text is shown at the bottom of the page

### Requirement: Placeholder exam pages
The route `/` SHALL show a signed-in parent the greeting, a "New exam" button and the section "My exams", which says that exams will appear there. The route `/exams/new` SHALL show a heading and one line of placeholder text. They SHALL NOT show exam forms or exam data yet.

#### Scenario: Empty exam list
- **WHEN** a signed-in parent opens `/`
- **THEN** the page shows the greeting, the heading "My exams" and the text "Your practice exams will appear here."

#### Scenario: Start a new exam
- **WHEN** a signed-in parent clicks the "New exam" button on `/`
- **THEN** `/exams/new` opens

#### Scenario: Page survives a refresh
- **WHEN** a signed-in parent reloads `/` or `/exams/new` in the browser
- **THEN** the same page is shown again with the header and footer

### Requirement: Header for signed-out visitors
The start page and the pages `/login`, `/signup`, `/forgot-password` and `/reset-password` SHALL show a simpler header with the logo, a "Sign in" link and the language switch, without links to pages that need an account. It SHALL fit on a phone screen 375 pixels wide in both languages.

#### Scenario: Simple header
- **WHEN** a signed-out visitor opens `/` or `/signup`
- **THEN** the header shows the logo, "Sign in" and "EN | DE", but not "My exams", "New exam" or "Account"
