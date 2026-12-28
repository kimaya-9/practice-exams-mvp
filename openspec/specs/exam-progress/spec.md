# exam-progress Specification

## Purpose

Shows parents where they are on the way from the form to the printed exam, and what comes next.

## Requirements

### Requirement: Progress bar with five steps
"New exam", the page of an exam and the print view of an approved exam SHALL show the steps "Set up", "Generate", "Review & edit", "Approve" and "Print" in this order. Finished steps, the current step and later steps SHALL look different: green with a tick, orange with the number, and grey with the number. Other pages SHALL not show the bar.

#### Scenario: Filling in the form
- **WHEN** a parent opens "New exam"
- **THEN** "Set up" is the current step and no step is finished

#### Scenario: Exam is being created
- **WHEN** a parent clicks "Create exam" and waits
- **THEN** "Generate" is the current step, and "Set up" is finished

#### Scenario: Creating fails
- **WHEN** the exam cannot be created
- **THEN** "Set up" is the current step again

#### Scenario: Draft
- **WHEN** a parent opens or edits a draft
- **THEN** "Review & edit" is the current step, and "Approve" is the next one

#### Scenario: Approved exam
- **WHEN** a parent opens an approved exam or its print view
- **THEN** "Print" is the current step, and the four steps before it are finished

#### Scenario: Approved exam is changed
- **WHEN** a parent changes an approved exam and saves
- **THEN** "Review & edit" is the current step again

### Requirement: Bar fits every screen
On a phone 375 pixels wide, the bar SHALL fit without scrolling sideways and name at least the current step and its number. On a laptop screen, an exam with 10 short questions SHALL still fit without scrolling. The bar SHALL not be printed.

#### Scenario: Phone
- **WHEN** a parent opens a draft on a phone
- **THEN** the bar says that this is step 3 of 5, "Review & edit"

#### Scenario: Screen reader
- **WHEN** a parent uses a screen reader on the page of a draft
- **THEN** it reads the steps as a list and names the current one
