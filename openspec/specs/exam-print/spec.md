# exam-print Specification

## Purpose

Lets parents put an approved exam on paper: a question paper for the child and a separate answer sheet for the parent.

## Requirements

### Requirement: Print view of an approved exam
`/exams/<id>/print` SHALL show an approved exam as two sheets: first the question paper, then the answer sheet. Both SHALL contain every question number of the exam exactly once and in order. Text from the exam SHALL be shown as plain text only and be marked so that browsers do not translate it.

#### Scenario: Five questions
- **WHEN** a parent opens the print view of an approved exam with 5 questions
- **THEN** the question paper shows questions 1 to 5, and the answer sheet shows the 5 matching answers

#### Scenario: Corrected answer
- **WHEN** a parent corrects an answer, approves the exam again and opens the print view
- **THEN** the answer sheet shows the corrected answer

### Requirement: Question paper
The question paper SHALL show class, subject, topics and version, lines for name and date, and empty lines under every question to write on. It SHALL not contain any answer.

#### Scenario: Paper for the child
- **WHEN** a parent looks at the question paper
- **THEN** there is room for name, date and every answer, and no answer from the exam is on it

### Requirement: Answer sheet
The answer sheet SHALL name class, subject, topics and version, so that it can be matched to its question paper, and show the number and the answer of every question.

#### Scenario: Two versions printed
- **WHEN** a parent prints Version 1 and Version 2 of the same exam
- **THEN** each question paper and each answer sheet shows its version

### Requirement: Labels in the language of the exam
The labels on both sheets, such as "Name" and "Date", SHALL be in the language of the exam. The buttons and messages around them SHALL be in the app language.

#### Scenario: German exam in the English app
- **WHEN** a parent uses the app in English and opens the print view of an exam in German
- **THEN** the sheets say "Name" and "Datum", and the buttons are in English

### Requirement: Print the sheets separately
One button SHALL print only the question paper and another one only the answer sheet. Printing with the browser's own command SHALL print both, with the answer sheet starting on a new page.

#### Scenario: Print the question paper
- **WHEN** a parent clicks "Print question paper"
- **THEN** the browser's print window opens and contains no answers

#### Scenario: Print with the keyboard
- **WHEN** a parent presses Ctrl+P on the print view
- **THEN** both sheets are printed, and no answer is on a page with questions

### Requirement: Name of a saved PDF
When a sheet is printed with its button, the browser SHALL be offered a name for the PDF made of PrepPilot, class, subject, topics, version and kind of sheet, in the language of the exam. The name SHALL be shortened if it is long and contain no characters that are forbidden in file names.

#### Scenario: Question paper and answer sheet
- **WHEN** a parent saves both sheets of version 2 as PDF
- **THEN** the names are the same except for "Practice exam" and "Answer sheet" at the end

### Requirement: PrepPilot on the sheets
Both sheets SHALL start with the PrepPilot logo and name, in the middle of the line.

#### Scenario: Logo on the paper
- **WHEN** a parent prints the question paper and the answer sheet
- **THEN** each of them starts with the logo and "PrepPilot" in the middle

### Requirement: Faint name in the background
Every printed page SHALL be able to show a faint PrepPilot logo and name behind the text, controlled by "Background graphics" in the print window. The page SHALL tell the parent about it, and the text SHALL stay readable.

#### Scenario: Background graphics ticked
- **WHEN** a parent ticks "Background graphics" and prints
- **THEN** every page shows the faint logo and name behind the text

#### Scenario: Background graphics not ticked
- **WHEN** a parent prints without ticking "Background graphics"
- **THEN** the paper stays white behind the text

### Requirement: Clean pages on paper
Printed pages SHALL contain only the sheets, without header, footer, buttons and messages of the app. In browsers that allow it, the browser's own date, page title and address SHALL not be printed. They SHALL fit on A4 paper in portrait format, stay readable without colours, and not split a question and its lines between two pages.

#### Scenario: Twenty questions
- **WHEN** a parent prints a question paper with 20 questions
- **THEN** it continues on further pages, and every question stands together with its lines on one page

#### Scenario: Date of the browser
- **WHEN** a parent prints in Edge or Chrome without changing the settings of the print window
- **THEN** no date, page title or address stands at the edge of the paper

#### Scenario: Black and white printer
- **WHEN** a parent prints without colours
- **THEN** all texts and lines are visible

### Requirement: Only approved exams are printed
The print view of a draft SHALL show none of its questions and answers and ask the parent to approve the exam first, with a link to it.

#### Scenario: Print view of a draft
- **WHEN** a parent opens the print view of a draft
- **THEN** they are asked to approve it first, and the page contains no question and no answer, also not in its source

#### Scenario: Changed after approving
- **WHEN** a parent changes an approved exam and then opens its print view
- **THEN** they are asked to approve it again

### Requirement: Way to the print view
The page of an approved exam SHALL have a button that opens the print view. The page of a draft SHALL not have it.

#### Scenario: Approved exam and draft
- **WHEN** a parent opens an approved exam, and then a draft
- **THEN** only the approved exam offers printing

### Requirement: Print view stays private
The print view of someone else's exam SHALL look exactly like that of an exam that does not exist. Signed-out visitors SHALL be sent to the sign-in page.

#### Scenario: Someone else's exam
- **WHEN** parent B opens the print view of parent A's approved exam
- **THEN** parent B sees "not found" and none of its content
