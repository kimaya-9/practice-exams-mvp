# Spec Delta

## ADDED Requirements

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
