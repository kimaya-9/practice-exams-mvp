# exam-overview Specification

## Purpose

Lets parents find the practice exams they have created and open one to see its settings, questions and answers.

## Requirements

### Requirement: List of exams
"My exams" SHALL list the signed-in parent's exams, newest first, each with class, subject, topics, version, creation date and a badge "Draft" or "Approved". Each entry SHALL open the page of that exam. Without exams, the page SHALL show the drawing and "Your practice exams will appear here."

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
`/exams/<id>` SHALL show the exam's settings, its status, the reminder that AI can make mistakes, and all questions in order with their answers. Text from the exam SHALL be shown as plain text only. Topics, questions and answers SHALL be marked so that browsers do not translate them.

#### Scenario: Open an exam
- **WHEN** a parent opens one of their exams with 5 questions
- **THEN** questions 1 to 5 are shown in order, each with its answer

#### Scenario: One topic or several
- **WHEN** a parent opens an exam with one topic, and then one with two topics
- **THEN** the first shows "Topic" and the second "Topics" in front of them

#### Scenario: Code in a topic
- **WHEN** a topic contains HTML code
- **THEN** the page shows it as text and does not run it

#### Scenario: Browser with automatic translation
- **WHEN** a parent uses the app in English and opens an exam in German in a browser that translates pages
- **THEN** its questions and answers stay in German

### Requirement: Exam looks like a question paper
The title, the settings and the questions SHALL stand together on one sheet, with the settings aligned in a table under the title. The reminder and the link to "My exams" SHALL stand outside the sheet.

#### Scenario: Sheet of an exam
- **WHEN** a parent opens an exam
- **THEN** the sheet starts with class and subject, followed by topics, difficulty, language, version and date in one table, and then the questions

### Requirement: Exam fits the window
The questions SHALL stand in one list, one per row. On a laptop screen, an exam with up to 10 short questions SHALL fit without scrolling and fill the height of the window, with larger text on taller screens; longer exams scroll with the page.

#### Scenario: Ten questions on a laptop
- **WHEN** a parent opens an exam with 10 sample questions on a screen area of 1280 by 720 pixels
- **THEN** all questions and answers are visible without scrolling

#### Scenario: Ten questions on a large screen
- **WHEN** a parent opens the same exam on a screen area 1080 pixels high
- **THEN** the text is larger, and the questions fill the page down to the footer

#### Scenario: More than ten questions
- **WHEN** a parent opens an exam with 20 questions
- **THEN** the page scrolls and shows all of them

### Requirement: Message after creating
Right after an exam was created, its page SHALL say that it is saved as a draft, that the parent should check the questions next, and that it can be found under "My exams". It SHALL stand out from the rest of the page without covering the questions. The message SHALL not appear when the exam is opened from the list.

#### Scenario: Exam just created
- **WHEN** a parent creates an exam and its page opens
- **THEN** the message is shown above the exam

#### Scenario: Exam opened later
- **WHEN** a parent opens the same exam from "My exams"
- **THEN** the message is not shown

### Requirement: Other parents' exams stay private
A parent SHALL only see their own exams. An exam of someone else SHALL look exactly like an exam that does not exist.

#### Scenario: Someone else's exam
- **WHEN** parent B opens the address of parent A's exam
- **THEN** parent B sees "not found" and none of its content

#### Scenario: Invalid address
- **WHEN** a parent opens `/exams/abc`
- **THEN** they see "not found" with a link to "My exams"
