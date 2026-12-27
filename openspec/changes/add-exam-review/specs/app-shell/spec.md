# Spec Delta

## ADDED Requirements

### Requirement: Way back
Pages below another page SHALL start with an arrow and a link that names where it leads: "New exam", the account page and the page of an exam to "My exams", signing in and signing up to the start page, and "Forgot password" to signing in. "My exams" and the start page SHALL have none.

#### Scenario: Back from a new exam
- **WHEN** a signed-in parent opens "New exam" and clicks the arrow back
- **THEN** "My exams" opens

#### Scenario: Signed-out visitor
- **WHEN** a visitor opens "Forgot password" and clicks the arrow back twice
- **THEN** the sign-in page opens, and then the start page

## MODIFIED Requirements

### Requirement: AI warning footer
Every page SHALL show the footer text "PrepPilot – AI can make mistakes. Always check the questions." The only exception is the page of an exam, which has its own reminder: its footer SHALL show only "PrepPilot".

#### Scenario: Footer on every page
- **WHEN** a visitor opens the start page, "My exams", "New exam" or the account page
- **THEN** the footer text is shown at the bottom of the page

#### Scenario: Page of an exam
- **WHEN** a parent opens a draft
- **THEN** "AI can make mistakes" is shown once, above the exam, and the footer shows only "PrepPilot"
