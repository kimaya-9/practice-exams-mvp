# Spec Delta

## MODIFIED Requirements

### Requirement: Approve an exam
A parent SHALL be able to approve their own draft on its page while no changes are being edited. Afterwards "My exams" SHALL open with a message that names the approved exam and has a button to its print view, and the badge in "My exams" and on the page of the exam SHALL say "Approved". If approving fails, the parent SHALL stay on the page and see why. An exam without all of its questions SHALL not be approved.

#### Scenario: Approve a draft
- **WHEN** a parent clicks "Approve" on a draft
- **THEN** "My exams" opens with the message, and the exam shows "Approved" there and on its page

#### Scenario: Print right after approving
- **WHEN** a parent clicks the print button in the message
- **THEN** the print view of the exam that was just approved opens

#### Scenario: Opened again later
- **WHEN** a parent opens an approved exam from "My exams"
- **THEN** it shows "Approved" without the message and without the button "Approve"

#### Scenario: Unsaved changes
- **WHEN** a parent is editing an exam
- **THEN** it cannot be approved before the changes are saved or cancelled
