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
- **WHEN** a visitor on any page clicks the logo or the name "PrepPilot"
- **THEN** the "My exams" page at `/` opens

### Requirement: Sticky header navigation
Every page SHALL show a header with the nav links "My exams" (`/`) and "New exam" (`/exams/new`) and an account link (`/account`). The header SHALL stay visible at the top while the page scrolls.

#### Scenario: Navigate to New exam
- **WHEN** a visitor clicks "New exam" in the header
- **THEN** the "New exam" page at `/exams/new` opens and the header is still shown

#### Scenario: Navigate to Account
- **WHEN** a visitor clicks the account link in the header
- **THEN** the "Account" page at `/account` opens

#### Scenario: Header stays visible while scrolling
- **WHEN** a page is taller than the window and the visitor scrolls down
- **THEN** the header remains visible at the top of the window

### Requirement: Current page is highlighted
The nav link of the page currently open SHALL be visually highlighted, and only that link.

#### Scenario: New exam is highlighted
- **WHEN** the visitor is on `/exams/new`
- **THEN** "New exam" is highlighted and "My exams" is not

### Requirement: Placeholder pages
The routes `/`, `/exams/new`, `/account` and `/login` SHALL each show a heading and one line of placeholder text. They SHALL NOT show forms, data or login behaviour yet.

#### Scenario: Empty exam list
- **WHEN** a visitor opens `/`
- **THEN** the page shows the heading "My exams" and the text "Your practice exams will appear here."

#### Scenario: Sign-in placeholder
- **WHEN** a visitor opens `/login`
- **THEN** the page shows the heading "Sign in" and no working form

#### Scenario: Page survives a refresh
- **WHEN** a visitor reloads any of the four pages in the browser
- **THEN** the same page is shown again with the header and footer

### Requirement: AI warning footer
Every page SHALL show the footer text "PrepPilot – AI can make mistakes. Always check the questions."

#### Scenario: Footer on every page
- **WHEN** a visitor opens any of the four pages
- **THEN** the footer text is shown at the bottom of the page
