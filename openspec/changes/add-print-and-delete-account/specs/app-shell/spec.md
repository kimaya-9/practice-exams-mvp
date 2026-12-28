# Spec Delta

## MODIFIED Requirements

### Requirement: Way back
Pages below another page SHALL start with an arrow and a link that names where it leads: "New exam", the account page and the page of an exam to "My exams", the print view to its exam, signing in and signing up to the start page, and "Forgot password" to signing in. "My exams" and the start page SHALL have none.

#### Scenario: Back from a new exam
- **WHEN** a signed-in parent opens "New exam" and clicks the arrow back
- **THEN** "My exams" opens

#### Scenario: Back from the print view
- **WHEN** a parent opens the print view of an exam and clicks the arrow back
- **THEN** the page of this exam opens

#### Scenario: Signed-out visitor
- **WHEN** a visitor opens "Forgot password" and clicks the arrow back twice
- **THEN** the sign-in page opens, and then the start page

## ADDED Requirements

### Requirement: Hand over clickable elements
The mouse pointer SHALL turn into a hand over every link, button, selection list and checkbox that can be used. Text fields SHALL keep the text cursor.

#### Scenario: Pointer over a button
- **WHEN** a parent moves the mouse over a button that can be clicked
- **THEN** the pointer is a hand
