# exam-data Specification

## Purpose

Defines how PrepPilot stores practice exams and their questions, the rules the stored data must always follow, and the privacy guarantee that a parent can only ever reach their own exams.

## Requirements

### Requirement: Exam record
The system SHALL store each exam with: owner, series id, version (1 or higher), school class, subject, topics (a list of text), difficulty (`easy`, `medium` or `hard`), number of questions (5–20), language, status (`draft` or `approved`) and creation time. A new exam SHALL start as `draft`.

#### Scenario: New exam defaults to draft
- **WHEN** an exam is saved without a status
- **THEN** its status is `draft`

#### Scenario: Invalid difficulty refused
- **WHEN** an exam is saved with difficulty `extreme`
- **THEN** the database refuses the row

### Requirement: Question count limits stored data
The database SHALL refuse an exam whose number of questions is below 5 or above 20, as a last safety net behind the form and server checks.

#### Scenario: Too few questions refused
- **WHEN** an exam is saved with 4 questions requested
- **THEN** the database refuses the row

#### Scenario: Too many questions refused
- **WHEN** an exam is saved with 21 questions requested
- **THEN** the database refuses the row

### Requirement: Question record
The system SHALL store each question with its exam, its number within the exam, the question text and the answer text. Each number SHALL appear only once per exam.

#### Scenario: Duplicate question number refused
- **WHEN** a second question with number 3 is saved for the same exam
- **THEN** the database refuses the row

### Requirement: Editing a question returns the exam to draft
When a question of an approved exam is changed, the exam's status SHALL become `draft`.

#### Scenario: Edit after approval
- **GIVEN** an approved exam
- **WHEN** one of its questions or answers is updated
- **THEN** the exam's status is `draft`

### Requirement: Parents see only their own data
Every exam and question table SHALL have Row Level Security so that a signed-in parent can read, create, change and delete only exams they own and the questions of those exams. Signed-out requests SHALL get no rows.

#### Scenario: Other parent's exam is invisible
- **GIVEN** parent A owns an exam
- **WHEN** parent B queries that exam or its questions by id
- **THEN** no rows are returned

#### Scenario: Cannot create an exam for someone else
- **WHEN** parent B tries to save an exam with parent A as owner
- **THEN** the database refuses the row

#### Scenario: Signed-out request gets nothing
- **WHEN** a request without a signed-in user queries exams
- **THEN** no rows are returned

### Requirement: Deleting a parent deletes their data
Deleting a parent's account SHALL delete all their exams, and deleting an exam SHALL delete all its questions.

#### Scenario: Cascade on user delete
- **GIVEN** a parent with two exams and their questions
- **WHEN** the parent's user is deleted
- **THEN** none of their exams or questions remain

### Requirement: Demo seed data
A re-runnable seed script SHALL create the demo parent `demo@example.com` (password taken from local settings, never from the repository) with one approved exam (Class 5, Mathematics, "fractions", 5 questions, English) and one draft exam (Class 3, German, "Nomen", 5 questions, German).

#### Scenario: Seed a fresh project
- **WHEN** the seed script runs against a project without the demo parent
- **THEN** the demo parent exists and owns exactly one approved and one draft exam, each with 5 questions

#### Scenario: Re-run the seed
- **WHEN** the seed script runs again while the demo parent already exists
- **THEN** the demo parent still owns exactly one approved and one draft exam, with no duplicates

#### Scenario: Missing password
- **WHEN** the seed script runs without a demo password in local settings
- **THEN** it stops with an error message and creates nothing
