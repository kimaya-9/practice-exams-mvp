# exam-review Specification

## Purpose

Lets parents correct the questions and answers of an exam, go back to the original text and approve the exam once they have checked it.

## Requirements

### Requirement: Edit questions and answers
A parent SHALL be able to change the questions and answers of their own exam on its page and to save or cancel. Each answer SHALL stand below its question, and each question with its answer in a box of its own. Every question and answer SHALL have between 1 and 500 characters; this SHALL be checked in the form and on the server. If one of them is refused, nothing SHALL be saved. The number of questions stays the same.

#### Scenario: Correct an answer
- **WHEN** a parent changes the answer of question 3 and saves
- **THEN** the exam shows the new answer, also after reloading, and the other questions are unchanged

#### Scenario: Cancel
- **WHEN** a parent changes a question and cancels
- **THEN** the exam shows the old question and nothing is saved

#### Scenario: Empty answer
- **WHEN** a parent empties an answer and saves
- **THEN** nothing is saved, the field is marked and says what to do

#### Scenario: Exam of someone else
- **WHEN** a signed-in parent sends changes for another parent's exam
- **THEN** nothing is changed and the answer does not reveal that the exam exists

### Requirement: Typed changes are not lost
If saving fails, the typed text SHALL stay in the fields and a message SHALL say what to do. Before leaving the page with unsaved changes, the browser SHALL ask. Typing SHALL count as using the app, so a parent is not signed out while editing.

#### Scenario: Signed out while editing
- **WHEN** a parent saves changes but is no longer signed in
- **THEN** the message asks them to sign in again, for example in another tab, and the typed text is still there

#### Scenario: Login ended on another device
- **WHEN** a parent signs out on their phone and then saves changes on their laptop
- **THEN** the laptop asks them to sign in again and the typed text is still there

#### Scenario: Back button
- **WHEN** a parent with unsaved changes uses the Back button of a current browser and then stays
- **THEN** the page and the typed text are still there

#### Scenario: Close the page
- **WHEN** a parent with unsaved changes closes the tab
- **THEN** the browser asks before it closes

#### Scenario: Start editing late
- **WHEN** a page was open for almost 5 hours and the parent then edits for 20 minutes
- **THEN** they stay signed in and can save

### Requirement: Original text stays available
The system SHALL keep the text that a question and its answer had before the first change. The page SHALL mark questions that differ from it. While editing, each field that differs SHALL show its original text and a ticked box "Use my change". Unticking SHALL put the original into this field only and still show the change; ticking again SHALL bring the change back. What the fields show is stored when the parent saves.

#### Scenario: Forgotten what was changed
- **WHEN** a parent changed question 3 twice and opens the exam a week later
- **THEN** question 3 is marked "Changed", and "Edit" shows the text it had before the first change

#### Scenario: Keep one change, undo another
- **WHEN** a parent changed the question and the answer of question 3, unticks only the box at the answer and saves
- **THEN** the answer is the original again, and the question keeps the change

#### Scenario: Tick again
- **WHEN** a parent unticks a box and ticks it again before saving
- **THEN** the field shows the parent's change again

#### Scenario: All changes undone
- **WHEN** a parent unticks all boxes of question 3 and saves
- **THEN** question 3 is no longer marked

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

### Requirement: Only the text on the page is approved
If the questions or answers were changed after the page was opened, the exam SHALL not be approved. The page SHALL show the latest text and ask the parent to check it.

#### Scenario: Changed in another tab
- **WHEN** an exam is open in two tabs, the parent changes an answer in one and clicks "Approve" in the other
- **THEN** the exam stays a draft, and the second tab shows the new answer and asks the parent to check it

### Requirement: Changed exams need a new approval
Saving a changed question or answer SHALL set an approved exam back to draft. The parent SHALL be told this while editing. Saving without a change SHALL keep the approval.

#### Scenario: Change an approved exam
- **WHEN** a parent changes an answer of an approved exam and saves
- **THEN** the exam is a draft again and can be approved again

#### Scenario: Save without a change
- **WHEN** a parent opens the fields of an approved exam and saves without changing anything
- **THEN** the exam stays approved
