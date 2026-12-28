# exam-generation Specification

## Purpose

Lets a signed-in parent describe the practice exam they need and turns that into a saved draft with exactly the requested number of questions and answers.

## Requirements

### Requirement: Exam form
`/exams/new` SHALL show a form with class, subject, topics, difficulty, number of questions and exam language. All fields are required and marked with a star. The exam language SHALL be independent of the app language.

#### Scenario: Starting values
- **WHEN** a parent opens the form in the English or German app
- **THEN** difficulty is medium, the number of questions is 10 and the exam language is German

#### Scenario: German exam in the English app
- **WHEN** a parent uses the app in English and creates an exam in German
- **THEN** the page stays English and the created questions are in German

#### Scenario: Form on a phone
- **WHEN** the form is opened on a screen 375 pixels wide, in English or German
- **THEN** every field is usable and the page does not scroll sideways

### Requirement: Allowed values
The system SHALL accept only these values:
- class: Class 1 to Class 13, chosen from a list
- subject: 1 to 60 characters, chosen from a list or typed in after "Other subject…"
- topics: 1 to 10, separated by commas or new lines, each up to 80 characters
- difficulty: easy, medium or hard
- number of questions: a whole number from 5 to 20
- exam language: English or German

#### Scenario: Topics are tidied up
- **WHEN** a parent enters "fractions, , decimals ,fractions"
- **THEN** the exam is saved with the topics "fractions" and "decimals"

### Requirement: Subjects fit the class
The list of subjects SHALL fit the class: primary school subjects for classes 1 to 4, secondary school subjects from class 5. The server SHALL accept any subject for any class, because schools differ.

#### Scenario: Subjects of a primary school class
- **WHEN** a parent chooses class 2
- **THEN** the list offers "Primary science" but not "Biology", and "Other subject…" is still available

#### Scenario: Class is changed later
- **WHEN** a parent has chosen class 7 and "Biology" and then changes to class 3
- **THEN** the subject is empty again and must be chosen anew, while a subject they typed in stays

### Requirement: Exam language follows the subject
Exams SHALL be in German unless the subject is English, because most schools in Germany teach in German. The form SHALL say in one line which language the exam will have, with a button to change it. Once the parent has chosen the language themselves, the form SHALL not change it any more.

#### Scenario: Subject English
- **WHEN** a parent chooses the subject English
- **THEN** the form says that the exam will be in English, and in German again when they choose Mathematics

#### Scenario: Parent changes the language
- **WHEN** a parent opens the list with "Change language", sets it to German and then chooses the subject English
- **THEN** the exam language stays German

#### Scenario: Parent keeps the language shown
- **WHEN** a parent opens the list with "Change language", leaves it on German and then chooses the subject English
- **THEN** the exam language stays German

### Requirement: Help with the topics
The empty topics field SHALL show an example that fits the chosen class and subject. While the parent types, the form SHALL show each recognised topic as a label, together with how many of the 10 topics are used. The name of the field SHALL be "Topic" while exactly one topic is entered, otherwise "Topics".

#### Scenario: Example for a subject
- **WHEN** a parent chooses class 5 and "Mathematics"
- **THEN** the empty topics field shows an example from mathematics

#### Scenario: Topics as labels
- **WHEN** a parent types "fractions, decimals"
- **THEN** the labels "fractions" and "decimals" and "2 of 10 topics" are shown

#### Scenario: One topic
- **WHEN** a parent enters only "fractions"
- **THEN** the field is called "Topic", and "Topics" again as soon as a second topic is entered

#### Scenario: Pasted list
- **WHEN** a parent pastes a list with one topic per line
- **THEN** each line becomes a topic of its own

### Requirement: Creating an exam
When a signed-in parent submits valid values, the system SHALL save one exam with status `draft` and version 1, together with exactly the requested number of questions, numbered from 1, each with an answer. Then it SHALL open the page of that exam.

#### Scenario: Valid exam request
- **WHEN** a signed-in parent submits the form with valid values and 7 questions
- **THEN** a draft with exactly 7 questions and 7 answers is saved for this parent and its page opens

#### Scenario: Waiting
- **WHEN** the questions are being created
- **THEN** the page says so, also for screen readers, and the button cannot be pressed a second time

### Requirement: Input is checked on the server
The server SHALL check every value again and refuse invalid requests with status 400 before any questions are created. The form SHALL show an understandable message in the app language and keep what the parent entered.

#### Scenario: Too few or too many questions
- **WHEN** a request asks for 4 or 21 questions
- **THEN** the answer is 400 with a message, no questions are created and nothing is saved

#### Scenario: Unknown or missing values
- **WHEN** a request has an unknown difficulty, no topics, a subject that is too long, or is not valid JSON
- **THEN** the answer is 400 and nothing is saved

### Requirement: Only signed-in parents create exams
`/api/generate` SHALL answer 401 without a valid login, and no questions SHALL be created. The exam SHALL always belong to the signed-in parent, whatever owner the request names.

#### Scenario: Not signed in
- **WHEN** `/api/generate` is called without a valid login
- **THEN** the answer is 401 and nothing is created or saved

### Requirement: Created questions are checked before saving
Whatever produces the questions, the system SHALL only accept a result with exactly the requested number of questions, each with a non-empty question and answer. Otherwise it SHALL save nothing and ask the parent to try again. An exam SHALL never remain saved without its questions.

#### Scenario: Unusable result
- **WHEN** the result is not readable, has the wrong number of questions or an empty answer
- **THEN** no exam is saved, the parent sees "Please try again" and the form keeps their entries

#### Scenario: Saving the questions fails
- **WHEN** the exam is saved but its questions cannot be saved
- **THEN** the exam is removed again and the parent is asked to try again

### Requirement: Demo mode
With `AI_MODE=demo`, or without this setting, the system SHALL create sample questions without contacting an AI service. They SHALL match the requested number and language, name the parent's topics, and be marked as samples in the question text. The form SHALL say that demo mode is on. With any other value, the system SHALL create nothing and say that creating exams is not available.

#### Scenario: Sample questions in German
- **WHEN** a parent requests 5 questions about "Nomen" in German in demo mode
- **THEN** 5 German questions marked "Beispielfrage" that name "Nomen" are saved, without a call to an AI service

#### Scenario: Mode that is not available
- **WHEN** `AI_MODE` has a value other than `demo`
- **THEN** the parent sees that creating exams is not available right now and nothing is saved

### Requirement: Different kinds of sample questions
In demo mode there SHALL be at least 15 kinds of sample questions per language, among them fill in the gap, true or false, multiple choice and find the mistake. Another version of an exam SHALL start with kinds that the version before did not use, as long as there are any.

#### Scenario: Two versions with 5 questions
- **WHEN** a parent creates an exam with 5 questions about one topic, and then another version
- **THEN** no question of Version 2 is the same as one of Version 1

#### Scenario: Marked as samples
- **WHEN** any kind of sample question is shown
- **THEN** its question and its answer say that they are samples, in the language of the exam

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
