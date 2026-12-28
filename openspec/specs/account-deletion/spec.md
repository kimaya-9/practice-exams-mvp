# account-deletion Specification

## Purpose

Lets parents remove their account and everything they stored in PrepPilot by themselves, without deleting it by accident.

## Requirements

### Requirement: Delete my account
A signed-in parent SHALL be able to delete their account on `/account`. This SHALL delete the login, the name, all exams and all questions for good. If deleting fails, the account and its exams SHALL stay and the parent SHALL see a message.

#### Scenario: Account deleted
- **WHEN** a parent with two exams confirms deleting their account with the correct password
- **THEN** the login, the exams and their questions no longer exist, and signing in with the old email address and password fails

#### Scenario: Deleting fails
- **WHEN** the account cannot be deleted because the service does not answer or is not set up
- **THEN** the parent stays signed in, nothing is deleted and a message asks them to try again later

#### Scenario: Answer lost
- **WHEN** the connection breaks before the answer arrives
- **THEN** a message says that it is not clear whether the account was deleted, and a second try confirms it if it was

### Requirement: Confirmation with the password
Before anything is deleted, the app SHALL say that all exams are deleted too and that nothing can be brought back, and ask for the current password. The server SHALL check the password itself.

#### Scenario: Cancelled
- **WHEN** a parent opens the question and clicks "Cancel"
- **THEN** nothing is deleted

#### Scenario: Wrong password
- **WHEN** a parent enters a wrong password
- **THEN** nothing is deleted and the message says that the password is wrong

#### Scenario: Child at the open computer
- **WHEN** someone who does not know the password uses the signed-in browser
- **THEN** they cannot delete the account

### Requirement: Only the own account
The server SHALL delete only the account of the login that sends the request, whatever else the request contains. Without a valid login it SHALL refuse.

#### Scenario: Someone else's account
- **WHEN** parent B sends a request that names parent A's account
- **THEN** parent A's account stays

#### Scenario: Signed out
- **WHEN** a request without a valid login asks to delete an account
- **THEN** it is refused with status 401 and nothing is deleted

#### Scenario: Another website
- **WHEN** another website makes the parent's browser send the request
- **THEN** it is refused and nothing is deleted

### Requirement: After deleting
After deleting, the parent SHALL be signed out and see the sign-in page with a message that the account was deleted. A login that is still open on another device SHALL not show or store any exams.

#### Scenario: Message after deleting
- **WHEN** a parent has deleted their account
- **THEN** the sign-in page says so in the app language, and pages that need a login send them back there

#### Scenario: Other device
- **WHEN** the same parent is still signed in on their phone
- **THEN** no exam is shown there and a new one cannot be created
