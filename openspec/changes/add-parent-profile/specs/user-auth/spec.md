## MODIFIED Requirements

### Requirement: Sign up
A visitor SHALL be able to create an account at `/signup` or in the card on the start page with an email address and a password of at least 8 characters. The form SHALL also offer a first name and a last name, both marked as optional; email and password SHALL be marked with a star as required. After a successful sign-up the parent SHALL be signed in and taken to "My exams" at `/`.

#### Scenario: Successful sign-up
- **WHEN** a visitor enters a new email and a password of 8 or more characters on `/signup` and submits
- **THEN** an account is created, the parent is signed in and `/` opens

#### Scenario: Sign-up with a name
- **WHEN** a visitor also enters the first name "Anna" and creates the account
- **THEN** "My exams" greets them as "Anna"

#### Scenario: Required fields are marked
- **WHEN** a visitor opens the sign-up form
- **THEN** email and password show a star, the names do not, and the form explains the star

#### Scenario: Sign-up without a name
- **WHEN** a visitor leaves both names empty and creates the account
- **THEN** the account is created

#### Scenario: Password too short
- **WHEN** a visitor submits `/signup` with a password shorter than 8 characters
- **THEN** no account is created, the form shows an error message and keeps the names and the email

#### Scenario: Email already registered
- **WHEN** a visitor signs up with an email that already has an account
- **THEN** no second account is created and the form shows an error message

### Requirement: Account page
The account page at `/account` SHALL show the signed-in parent's name and email address, separate forms to change name and password, and a "Sign out" button.

#### Scenario: Account shows email
- **WHEN** the demo parent opens `/account`
- **THEN** the page shows the heading "Account", the text `demo@example.com` and a "Sign out" button

#### Scenario: Account shows the settings
- **WHEN** a parent with their own account opens `/account`
- **THEN** the page shows the email address, a name form with the saved name filled in, and a password form
