# Spec Delta

## MODIFIED Requirements

### Requirement: Account page
The account page at `/account` SHALL show the signed-in parent's name and email address, separate forms to change name and password, a "Sign out" button, and at the end a separate section to delete the account.

#### Scenario: Account shows email
- **WHEN** the demo parent opens `/account`
- **THEN** the page shows the heading "Account", the text `demo@example.com` and a "Sign out" button

#### Scenario: Account shows the settings
- **WHEN** a parent with their own account opens `/account`
- **THEN** the page shows the email address, a name form with the saved name filled in, a password form and, below them, "Delete my account"

### Requirement: Sign up
A visitor SHALL be able to create an account at `/signup` or in the card on the start page with an email address and a password that follows the rule for new passwords. The form SHALL also offer a first name and a last name, both marked as optional; email and password SHALL be marked with a star as required. After a successful sign-up the parent SHALL be signed in and taken to "My exams" at `/`.

#### Scenario: Successful sign-up
- **WHEN** a visitor enters a new email and a password that follows the rule on `/signup` and submits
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

#### Scenario: Password breaks the rule
- **WHEN** a visitor submits the password "abcdefg1"
- **THEN** no account is created and the message names what is missing: a special character

#### Scenario: Email address not complete
- **WHEN** a visitor submits "parent" as the email address
- **THEN** no account is created and the message says that the address is not complete

#### Scenario: Email address cannot be reached
- **WHEN** the confirmation email cannot be sent to the address, or too many emails were sent
- **THEN** the message says which of the two it is

#### Scenario: Email already registered
- **WHEN** a visitor signs up with an email that already has an account
- **THEN** no second account is created and the form says that the account already exists, also when new accounts must be confirmed by email

### Requirement: Sign in
A parent SHALL be able to sign in at `/login` with email and password. On success they SHALL return to the page they originally asked for, or to `/` if none. Wrong credentials SHALL show one generic error that does not reveal whether the email exists. A missing or incomplete entry, an unconfirmed email address, too many tries and a missing connection SHALL each have their own message. The rule for new passwords SHALL NOT be checked here, so older passwords keep working.

#### Scenario: Successful sign-in
- **WHEN** the demo parent enters the correct email and password on `/login`
- **THEN** they are signed in and `/` opens

#### Scenario: Return to the requested page
- **WHEN** a signed-out visitor opens `/account`, is sent to `/login`, and signs in
- **THEN** `/account` opens

#### Scenario: Wrong password
- **WHEN** a parent submits `/login` with a wrong password
- **THEN** they stay signed out and see "Email or password is wrong."

#### Scenario: Email not confirmed yet
- **WHEN** a parent signs in with the correct password before clicking the link in the confirmation email
- **THEN** they stay signed out and the message asks them to click the link first

### Requirement: Forgot and reset password
A parent SHALL be able to request a password-reset email at `/forgot-password`. The link in that email SHALL open `/reset-password`, where they set a new password that follows the rule for sign-up. The request page SHALL show the same confirmation whether or not the email exists.

#### Scenario: Request a reset link
- **WHEN** a visitor enters an email on `/forgot-password` and submits
- **THEN** the page shows "If an account exists for this email, we sent a reset link."

#### Scenario: Repeated reset requests reveal nothing
- **WHEN** a visitor requests reset links for the same email several times in a row, so the email provider's sending limit is reached
- **THEN** the page still shows "If an account exists for this email, we sent a reset link.", exactly as for an email without an account

#### Scenario: Set a new password
- **WHEN** a parent opens a valid reset link and enters a new password that follows the rule on `/reset-password`
- **THEN** the password is changed, they are signed in and `/` opens

#### Scenario: Invalid or expired reset link
- **WHEN** a visitor opens `/reset-password` without a valid reset session
- **THEN** no password can be changed and the page offers a link to request a new reset email

## ADDED Requirements

### Requirement: Rule for new passwords
A new password SHALL have at least 8 characters with at least one letter, one number and one special character. This SHALL count for sign-up, the reset link and the account page. The form SHALL show the parts of the rule and mark each fulfilled one while typing.

#### Scenario: List while typing
- **WHEN** a visitor types "abcdefg1" as a new password
- **THEN** length, letter and number are marked as fulfilled, and the special character is not

### Requirement: A message for each problem
Every known problem at sign-up and sign-in SHALL have its own message in the language of the app, not in the language of the browser.

#### Scenario: Nothing entered
- **WHEN** a visitor submits the empty sign-up form in German
- **THEN** a German message of PrepPilot asks for the email address
