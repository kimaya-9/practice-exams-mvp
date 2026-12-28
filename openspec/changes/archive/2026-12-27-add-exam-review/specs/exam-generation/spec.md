# Spec Delta

## ADDED Requirements

### Requirement: Different kinds of sample questions
In demo mode there SHALL be at least 15 kinds of sample questions per language, among them fill in the gap, true or false, multiple choice and find the mistake. Another version of an exam SHALL start with kinds that the version before did not use, as long as there are any.

#### Scenario: Two versions with 5 questions
- **WHEN** a parent creates an exam with 5 questions about one topic, and then another version
- **THEN** no question of Version 2 is the same as one of Version 1

#### Scenario: Marked as samples
- **WHEN** any kind of sample question is shown
- **THEN** its question and its answer say that they are samples, in the language of the exam
