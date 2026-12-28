# exam-versions Specification

## Purpose

Lets parents create further versions of an exam with the same settings and other questions, and move between them.

## Requirements

### Requirement: Create another version
A parent SHALL be able to create another version of their own exam from its page. It SHALL be a new draft with the same class, subject, topics, difficulty, number of questions and language. The earlier versions SHALL stay unchanged. Its questions SHALL be checked like those of a new exam before anything is saved.

#### Scenario: Second paper on the same topic
- **WHEN** a parent clicks "Create another version" on Version 1 of an exam about "past tense"
- **THEN** the page of a new draft about "past tense" with "Version 2" opens, and Version 1 is unchanged

#### Scenario: Exam of someone else
- **WHEN** a signed-in parent asks for another version of another parent's exam
- **THEN** nothing is created and the answer does not reveal that the exam exists

#### Scenario: Creating fails
- **WHEN** no usable questions are created
- **THEN** nothing is saved and the parent sees "please try again" on the same page

### Requirement: Version numbers are given by the app
The new version SHALL get the highest existing number of its exam plus one, no matter from which version it was created. A number SHALL exist only once per exam, also if a parent clicks twice or uses two devices.

#### Scenario: From an old version
- **WHEN** Versions 1 and 2 exist and a parent creates another version from Version 1
- **THEN** the new one is Version 3

#### Scenario: After deleting the newest
- **WHEN** Versions 1 and 2 exist, the parent deletes Version 2 and creates another version
- **THEN** the new one is Version 2

#### Scenario: Two devices at the same time
- **WHEN** a parent creates another version on two devices at the same moment and the app chooses the next number for one of them
- **THEN** both versions exist with different numbers, and each has the questions made for its own number

#### Scenario: Double click
- **WHEN** a parent clicks "Create another version" twice quickly
- **THEN** one new version is created

### Requirement: Links between versions
If an exam has more than one version, its page SHALL show links to all of them in order and mark the one that is open.

#### Scenario: Go to the first version
- **WHEN** a parent opens Version 2 and clicks "Version 1"
- **THEN** the page of Version 1 opens

#### Scenario: Only one version
- **WHEN** an exam has one version
- **THEN** no links to versions are shown
