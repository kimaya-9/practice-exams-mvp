## MODIFIED Requirements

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
