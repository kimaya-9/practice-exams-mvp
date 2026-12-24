# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Placeholder exam pages`
- TO: `### Requirement: Exam pages in the shell`

## MODIFIED Requirements

### Requirement: Exam pages in the shell
The route `/` SHALL show a signed-in parent the greeting, a "New exam" button and the section "My exams" with their exams. The route `/exams/new` SHALL show the form for a new exam.

#### Scenario: Empty exam list
- **WHEN** a signed-in parent without exams opens `/`
- **THEN** the page shows the greeting, the heading "My exams" and the text "Your practice exams will appear here."

#### Scenario: Start a new exam
- **WHEN** a signed-in parent clicks the "New exam" button on `/`
- **THEN** `/exams/new` opens

#### Scenario: Page survives a refresh
- **WHEN** a signed-in parent reloads `/` or `/exams/new` in the browser
- **THEN** the same page is shown again with the header and footer
