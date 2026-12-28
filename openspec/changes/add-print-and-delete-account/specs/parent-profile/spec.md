# Spec Delta

## MODIFIED Requirements

### Requirement: Demo account stays unchanged
The shared demo account SHALL NOT be able to change its name or password or to delete itself in the app. The account page SHALL explain why.

#### Scenario: Demo account settings
- **WHEN** someone signed in with the demo account opens `/account`
- **THEN** the page explains that the demo account cannot be changed or deleted, and no change is accepted by the server, also not through a reset link

#### Scenario: Demo account cannot be deleted
- **WHEN** someone signed in with the demo account sends the request to delete the account with the correct password
- **THEN** the server refuses it, and the demo account and its exams stay

### Requirement: Change the password
A signed-in parent SHALL be able to change their password on `/account` by entering the current password and a new one that follows the rule for sign-up. Afterwards the parent SHALL stay signed in on this device and be signed out on all others. Setting a new password without the current one SHALL only be possible within 15 minutes after opening a valid reset link, and only once per link.

#### Scenario: Password changed
- **WHEN** a parent enters the correct current password and a valid new password
- **THEN** a success message appears, and signing in works with the new password but not with the old one

#### Scenario: New password breaks the rule
- **WHEN** a parent enters a new password without a special character
- **THEN** the password stays unchanged and the message names what is missing

#### Scenario: Wrong current password
- **WHEN** a parent enters a wrong current password
- **THEN** the password stays unchanged and the form says that the current password is wrong

#### Scenario: Reset page without a reset link
- **WHEN** a signed-in parent opens `/reset-password` without having opened a reset link
- **THEN** no password can be changed there, whatever cookies or form values the browser sends

#### Scenario: Reset link already used
- **WHEN** a parent has set a new password through a reset link and opens `/reset-password` again
- **THEN** no password can be changed there without a new link
