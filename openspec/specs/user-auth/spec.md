# user-auth Specification

## Purpose

Lets a parent create a PrepPilot account, sign in and out, recover a forgotten password, and keeps every app page behind sign-in so each parent only works in their own account.

## Requirements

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

### Requirement: Sign in
A parent SHALL be able to sign in at `/login` with email and password. On success they SHALL return to the page they originally asked for, or to `/` if none. Wrong credentials SHALL show one generic error that does not reveal whether the email exists.

#### Scenario: Successful sign-in
- **WHEN** the demo parent enters the correct email and password on `/login`
- **THEN** they are signed in and `/` opens

#### Scenario: Return to the requested page
- **WHEN** a signed-out visitor opens `/account`, is sent to `/login`, and signs in
- **THEN** `/account` opens

#### Scenario: Wrong password
- **WHEN** a parent submits `/login` with a wrong password
- **THEN** they stay signed out and see "Email or password is wrong."

### Requirement: Sign out
A signed-in parent SHALL be able to sign out from the account page. After signing out, protected pages SHALL no longer be reachable without signing in again.

#### Scenario: Sign out
- **WHEN** a signed-in parent clicks "Sign out" on `/account`
- **THEN** they are signed out and `/login` opens

#### Scenario: Back button after sign-out
- **WHEN** a parent has signed out and then opens `/` directly
- **THEN** the start page for signed-out visitors opens and none of their data is shown

### Requirement: Forgot and reset password
A parent SHALL be able to request a password-reset email at `/forgot-password`. The link in that email SHALL open `/reset-password`, where they set a new password of at least 8 characters. The request page SHALL show the same confirmation whether or not the email exists.

#### Scenario: Request a reset link
- **WHEN** a visitor enters an email on `/forgot-password` and submits
- **THEN** the page shows "If an account exists for this email, we sent a reset link."

#### Scenario: Repeated reset requests reveal nothing
- **WHEN** a visitor requests reset links for the same email several times in a row, so the email provider's sending limit is reached
- **THEN** the page still shows "If an account exists for this email, we sent a reset link.", exactly as for an email without an account

#### Scenario: Set a new password
- **WHEN** a parent opens a valid reset link and enters a new password of 8 or more characters on `/reset-password`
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
The account page at `/account` SHALL show the signed-in parent's name and email address, separate forms to change name and password, and a "Sign out" button.

#### Scenario: Account shows email
- **WHEN** the demo parent opens `/account`
- **THEN** the page shows the heading "Account", the text `demo@example.com` and a "Sign out" button

#### Scenario: Account shows the settings
- **WHEN** a parent with their own account opens `/account`
- **THEN** the page shows the email address, a name form with the saved name filled in, and a password form

### Requirement: No secret keys in the browser
Browser code SHALL use only the public Supabase URL and publishable key. The Supabase secret key SHALL never be sent to the browser.

#### Scenario: Secret key not in page source
- **WHEN** any page is loaded and its HTML and JavaScript bundles are searched for the value of the secret key
- **THEN** the secret key is not found
