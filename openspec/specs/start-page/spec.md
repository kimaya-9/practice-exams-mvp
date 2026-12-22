# start-page Specification

## Purpose

Welcomes signed-out visitors at `/`: explains in a few seconds what PrepPilot does for parents, and lets them sign in or create an account right there.

## Requirements

### Requirement: Start page content
The start page SHALL show, in this order: a headline with a short explanation and a start button, a drawing of a parent and child practising at a table, the three steps (enter topics, check, print), a short section about the parent's role, and a card to sign in or create an account. It SHALL NOT claim that the app is a demo or show exam data.

#### Scenario: First visit
- **WHEN** a signed-out visitor opens `/`
- **THEN** the headline, the drawing, the three steps and the sign-in card are shown in their language

#### Scenario: Start button
- **WHEN** a visitor clicks the start button below the headline
- **THEN** the page moves to the card with "Create account" selected

#### Scenario: On a phone
- **WHEN** the start page is opened on a screen 375 pixels wide, in English or German
- **THEN** all parts are shown below each other and the page does not scroll sideways

### Requirement: Sign in from the start page
The card SHALL offer "Sign in" and "Create account" with the same fields, rules and messages as `/login` and `/signup`.

#### Scenario: Sign in on the start page
- **WHEN** a parent enters the correct email and password in the card
- **THEN** they are signed in and "My exams" is shown

#### Scenario: Wrong password on the start page
- **WHEN** a parent enters a wrong password in the card
- **THEN** the start page stays open and the card shows the same message as `/login`

#### Scenario: Switch to Create account
- **WHEN** a visitor selects "Create account" in the card
- **THEN** the card shows the sign-up form without leaving the page

### Requirement: Calm animations
Animations SHALL never be needed to read or use a page. The visitor SHALL be able to pause the moving drawing. If the device asks for reduced motion, nothing SHALL move.

#### Scenario: Pause the drawing
- **WHEN** a visitor clicks the pause button at the drawing
- **THEN** the drawing stands still, and clicking again continues it

#### Scenario: Reduced motion
- **WHEN** a visitor whose device asks for reduced motion opens the start page
- **THEN** all content is visible at once and nothing moves

#### Scenario: Browser without scroll animations
- **WHEN** a browser does not support animations while scrolling
- **THEN** all sections are fully visible without them
