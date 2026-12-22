# Spec Delta

## REMOVED Requirements

### Requirement: Placeholder pages
**Reason**: `/login` and `/account` become real pages (sign-in form, account details) defined by the `user-auth` capability, and every app page now requires sign-in.
**Migration**: Replaced by "Placeholder exam pages" below for `/` and `/exams/new`; see `user-auth` for `/login` and `/account`.

## ADDED Requirements

### Requirement: Placeholder exam pages
The routes `/` and `/exams/new` SHALL each show a heading and one line of placeholder text to a signed-in parent. They SHALL NOT show forms or exam data yet.

#### Scenario: Empty exam list
- **WHEN** a signed-in parent opens `/`
- **THEN** the page shows the heading "My exams" and the text "Your practice exams will appear here."

#### Scenario: Page survives a refresh
- **WHEN** a signed-in parent reloads `/` or `/exams/new` in the browser
- **THEN** the same page is shown again with the header and footer
