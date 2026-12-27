# Spec Delta

## ADDED Requirements

### Requirement: One box per exam
The exams SHALL stand in one column, one box per exam. All versions of an exam SHALL stand in its box, below each other, starting with Version 1.

#### Scenario: Several versions
- **WHEN** a parent has an old exam about "past tense" and a newer one about "fractions", and creates Version 2 of "past tense"
- **THEN** the first box is "past tense" with Version 1 and Version 2, and the second is "fractions"

### Requirement: Every subject has its own design
Each subject that the form offers SHALL have its own picture and colour; German, English, French, Spanish and Italian SHALL show letters typical for them, not the flag of a country. The design SHALL stand in the box of the exam in "My exams" and at the top of its question paper. A subject that the app does not know SHALL get a neutral design.

#### Scenario: English and German
- **WHEN** a parent has an exam in English and one in German as a subject
- **THEN** each shows its own letters and colour

#### Scenario: Own subject
- **WHEN** a parent typed in the subject "Religion"
- **THEN** its exam shows a sheet of paper on grey

### Requirement: Delete one version
Each version in "My exams" SHALL have a button that deletes it after the parent has confirmed. The confirmation SHALL name the version, class, subject and topics and say that it cannot be undone. Only this version with its questions and answers SHALL be deleted. A parent SHALL not be able to delete another parent's exam.

#### Scenario: One of several versions
- **WHEN** an exam has Versions 1, 2 and 3 and the parent deletes Version 2 and confirms
- **THEN** Versions 1 and 3 stay in the box with their numbers

#### Scenario: Last version
- **WHEN** the parent deletes the only version of an exam
- **THEN** its box is no longer in the list

#### Scenario: Cancel
- **WHEN** the parent clicks the bin and then "Cancel"
- **THEN** nothing is deleted

#### Scenario: Deleting fails
- **WHEN** the database does not answer after the parent confirmed
- **THEN** the exam stays and the parent sees that it could not be deleted

### Requirement: Ten exams per page
"My exams" SHALL show at most 10 exams at a time; all versions of an exam count as one. With more than 10 exams, it SHALL show the page number, the number of pages and arrows to the previous and next page. A page number that does not exist SHALL show the nearest page.

#### Scenario: More than ten
- **WHEN** a parent with 11 exams opens "My exams" and clicks the arrow forward
- **THEN** the first page showed 10 exams, and the second shows the oldest one

#### Scenario: Ten or fewer
- **WHEN** a parent with 10 exams opens "My exams"
- **THEN** all are shown and there are no arrows

#### Scenario: Back from an exam
- **WHEN** a parent opens an exam from page 2 and uses the browser's Back button
- **THEN** page 2 is shown again

#### Scenario: Last exam of a page
- **WHEN** a parent deletes the only exam on page 2
- **THEN** page 1 is shown

## MODIFIED Requirements

### Requirement: List of exams
"My exams" SHALL list the signed-in parent's exams, each with class, subject, topics, version, creation date and a badge "Draft" or "Approved". The exam with the newest version SHALL come first. Each version SHALL open its own page. On phones, the creation date MAY be left out. Without exams, the page SHALL show the drawing and "Your practice exams will appear here."

#### Scenario: Parent with exams
- **WHEN** a parent with one approved exam and one draft opens "My exams"
- **THEN** both are listed with the right badge and the drawing is not shown

#### Scenario: Back after creating an exam
- **WHEN** a parent opens "My exams", creates an exam and returns with the browser's Back button
- **THEN** the new exam is in the list without reloading the page

#### Scenario: Parent without exams
- **WHEN** a parent without exams opens "My exams"
- **THEN** the drawing and the text are shown

#### Scenario: List cannot be loaded
- **WHEN** the database does not answer
- **THEN** the page says that the exams could not be loaded, not that there are none

### Requirement: Page of one exam
`/exams/<id>` SHALL show the exam's settings, its status and all questions in order with their answers. Above a draft, it SHALL remind the parent that AI can make mistakes and that they should check it; above an approved exam, it SHALL say that the parent has approved it. Text from the exam SHALL be shown as plain text only. Topics, questions and answers SHALL be marked so that browsers do not translate them.

#### Scenario: Open an exam
- **WHEN** a parent opens one of their exams with 5 questions
- **THEN** questions 1 to 5 are shown in order, each with its answer

#### Scenario: Draft and approved exam
- **WHEN** a parent opens a draft, and then an approved exam
- **THEN** the reminder to check the questions is shown only above the draft

#### Scenario: One topic or several
- **WHEN** a parent opens an exam with one topic, and then one with two topics
- **THEN** the first shows "Topic" and the second "Topics" in front of them

#### Scenario: Code in a topic
- **WHEN** a topic contains HTML code
- **THEN** the page shows it as text and does not run it

#### Scenario: Browser with automatic translation
- **WHEN** a parent uses the app in English and opens an exam in German in a browser that translates pages
- **THEN** its questions and answers stay in German
