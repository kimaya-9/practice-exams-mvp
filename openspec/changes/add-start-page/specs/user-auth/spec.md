# Spec Delta

## MODIFIED Requirements

### Requirement: Sign out
A signed-in parent SHALL be able to sign out from the account page. After signing out, protected pages SHALL no longer be reachable without signing in again.

#### Scenario: Sign out
- **WHEN** a signed-in parent clicks "Sign out" on `/account`
- **THEN** they are signed out and `/login` opens

#### Scenario: Back button after sign-out
- **WHEN** a parent has signed out and then opens `/` directly
- **THEN** the start page for signed-out visitors opens and none of their data is shown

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
