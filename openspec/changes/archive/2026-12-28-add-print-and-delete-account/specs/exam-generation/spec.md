# Spec Delta

## ADDED Requirements

### Requirement: Form fits a laptop screen
On a laptop screen of 1280 by 720 pixels, `/exams/new` SHALL fit without scrolling in both languages, also with a few topics and with the messages for empty fields. The form SHALL be narrower than the header and use the height of a laptop window; on taller screens, a small empty space MAY stay below it. The gaps between the rows SHALL stay small and even; the empty field for the topics SHALL have at most 4 lines. Many topics or a phone screen MAY make the page scroll.

#### Scenario: Opening the form on a laptop
- **WHEN** a parent opens `/exams/new` on a screen of 1280 by 720 pixels
- **THEN** every field and the button "Create exam" are visible, and the page does not scroll

#### Scenario: Large screen
- **WHEN** a parent opens `/exams/new` on a screen of 1920 by 950 pixels
- **THEN** only a small space stays empty below the form, the gaps between the rows are as small as on a laptop, and the page does not scroll

#### Scenario: Empty form submitted
- **WHEN** the parent submits the empty form on this screen
- **THEN** all messages and the button are visible, and the page does not scroll

## REMOVED Requirements

### Requirement: What happens next
**Reason**: The progress bar above the form shows the same steps.
**Migration**: None. The sentence below the title still says that the parent checks the questions.
