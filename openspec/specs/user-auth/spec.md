# user-auth Specification

## Purpose

Lets a parent create a PrepPilot account, sign in and out, recover a forgotten password, and keeps every app page behind sign-in so each parent only works in their own account.

## Requirements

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

### Requirement: Sign out
A signed-in parent SHALL be able to sign out from the account page. After signing out, protected pages SHALL no longer be reachable without signing in again.

#### Scenario: Sign out
- **WHEN** a signed-in parent clicks "Sign out" on `/account`
- **THEN** they are signed out and `/login` opens

#### Scenario: Back button after sign-out
- **WHEN** a parent has signed out and then opens `/` directly
- **THEN** the start page for signed-out visitors opens and none of their data is shown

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

### Requirement: Show password while typing
Every password field (sign-in, sign-up, new password) SHALL have an eye button that switches between hidden and visible text, so a parent can check what they typed. The password SHALL be hidden when the page opens.

#### Scenario: Show and hide the password
- **WHEN** a parent types a password and clicks the eye button
- **THEN** the password is shown as plain text, and clicking again hides it

#### Scenario: Hidden by default
- **WHEN** a page with a password field opens
- **THEN** the password field hides what is typed

### Requirement: Protected pages
Every page except `/login`, `/signup`, `/forgot-password`, `/reset-password` and `/api/health` SHALL require a signed-in parent. A signed-out visitor SHALL be redirected to `/login`, remembering the requested page. The only exception is `/`, which SHALL show signed-out visitors the start page and signed-in parents "My exams".

#### Scenario: Signed-out visitor opens the start page
- **WHEN** a signed-out visitor opens `/`
- **THEN** the start page is shown at the same address, without any exam data

#### Scenario: Signed-in parent opens the start page
- **WHEN** a signed-in parent opens `/`
- **THEN** "My exams" is shown

#### Scenario: Signed-out visitor opens New exam
- **WHEN** a signed-out visitor opens `/exams/new`
- **THEN** they are redirected to `/login`

#### Scenario: Health check stays public
- **WHEN** anyone requests `/api/health` without signing in
- **THEN** the health response is returned, not a redirect

#### Scenario: Signed-in parent opens the login page
- **WHEN** a signed-in parent opens `/login` or `/signup`
- **THEN** they are redirected to `/`

### Requirement: Account page
The account page at `/account` SHALL show the signed-in parent's name and email address, separate forms to change name and password, a "Sign out" button, and at the end a separate section to delete the account.

#### Scenario: Account shows email
- **WHEN** the demo parent opens `/account`
- **THEN** the page shows the heading "Account", the text `demo@example.com` and a "Sign out" button

#### Scenario: Account shows the settings
- **WHEN** a parent with their own account opens `/account`
- **THEN** the page shows the email address, a name form with the saved name filled in, a password form and, below them, "Delete my account"

### Requirement: No secret keys in the browser
Browser code SHALL use only the public Supabase URL and publishable key. The Supabase secret key SHALL never be sent to the browser.

#### Scenario: Secret key not in page source
- **WHEN** any page is loaded and its HTML and JavaScript bundles are searched for the value of the secret key
- **THEN** the secret key is not found

### Requirement: Sign out after 5 hours without use
A parent who has not used the app on a device for more than 5 hours SHALL be signed out on that device. Opening a page or saving something counts as use and starts the 5 hours again. Other devices SHALL stay signed in.

#### Scenario: Next morning
- **WHEN** a parent last used the app 6 hours ago and opens `/exams/new`
- **THEN** they are signed out and `/login` opens

#### Scenario: Short break
- **WHEN** a parent last used the app 4 hours ago and opens "My exams"
- **THEN** they are still signed in, and the 5 hours start again

#### Scenario: Start address after a long break
- **WHEN** a parent last used the app 6 hours ago and opens `/`
- **THEN** `/login` opens once with the explanation, and none of their data is shown

#### Scenario: Saving after a long break
- **WHEN** a parent sends the form for a new exam 6 hours after the last use
- **THEN** no exam is created and the form asks them to sign in again

#### Scenario: Signing in again
- **WHEN** a parent was signed out after a long break and signs in again
- **THEN** they stay signed in and the 5 hours start from this moment

#### Scenario: Signed in when the rule is introduced
- **WHEN** a parent is signed in and the app has not stored a time of last use yet
- **THEN** they stay signed in and the 5 hours start with this visit

### Requirement: Explanation after an automatic sign-out
After an automatic sign-out, `/login` SHALL explain in the app language that the parent was signed out because they had not used the app for a while. After signing in, the parent SHALL return to the page they wanted. The explanation SHALL not appear in any other case.

#### Scenario: Back to the wanted page
- **WHEN** a parent is signed out automatically while opening `/account` and then signs in
- **THEN** the explanation was shown on `/login`, and `/account` opens

#### Scenario: Already signed in in another tab
- **WHEN** a parent signs in in one tab and then loads the sign-in page again in another tab that was open at an exam
- **THEN** that exam opens

#### Scenario: Normal sign-out
- **WHEN** a parent clicks "Sign out"
- **THEN** `/login` opens without the explanation

### Requirement: Open pages do not stay visible
A signed-in page that stays open for more than 5 hours without use SHALL not keep showing its content. If the parent used the app in another tab in the meantime, they SHALL stay signed in.

#### Scenario: Laptop left open
- **WHEN** an exam is open, the laptop sleeps for 6 hours and someone opens it again
- **THEN** the page changes to `/login` without a click

#### Scenario: Second tab in use
- **WHEN** one tab was untouched for 6 hours and the parent used another tab an hour ago
- **THEN** the parent stays signed in in both tabs

### Requirement: Email links after a long break
A valid link from an email SHALL work even if an old login on the device is past the 5 hours. An invalid link SHALL not extend an old login.

#### Scenario: Reset link after a long break
- **WHEN** a parent last used the app 6 hours ago and opens a valid reset link
- **THEN** `/reset-password` opens and they can set a new password

#### Scenario: Invalid link after a long break
- **WHEN** the same parent opens an invalid link and then `/`
- **THEN** they are signed out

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
