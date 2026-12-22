# Spec Delta

## ADDED Requirements

### Requirement: Database check
On every request, `/api/health` SHALL ask the database a question and report the result as `database`: "ok" or "error". The result SHALL be "ok" only if the database answers within 5 seconds, knows the exams table and refuses to show exams to a signed-out visitor. If the result is "error", `status` SHALL be "error" and the response SHALL be HTTP 503.

#### Scenario: Database is healthy
- **WHEN** `/api/health` is requested and the database answers correctly
- **THEN** the response is HTTP 200 with `"status": "ok"` and `"database": "ok"`

#### Scenario: Database cannot be reached
- **WHEN** `/api/health` is requested and the database cannot be reached or rejects the app's key
- **THEN** the response is HTTP 503 with `"status": "error"` and `"database": "error"`

#### Scenario: Database is too slow
- **WHEN** `/api/health` is requested and the database has not answered after 5 seconds
- **THEN** the app stops waiting and the response is HTTP 503 with `"database": "error"`

#### Scenario: Exams are open to strangers
- **WHEN** `/api/health` is requested and the database lets a signed-out visitor read the exams table
- **THEN** the response is HTTP 503 with `"database": "error"`

## MODIFIED Requirements

### Requirement: Health endpoint
The backend SHALL answer `GET /api/health` with a JSON body containing `status` ("ok" or "error"), `app` ("preppilot"), `version`, `commit`, `environment`, `database` ("ok" or "error") and `time` (ISO 8601). A healthy backend SHALL answer with HTTP 200 and `status` "ok".

#### Scenario: Healthy deployment
- **WHEN** anyone requests `/api/health` on the live site
- **THEN** the response is HTTP 200 with `"status": "ok"` and `"app": "preppilot"`
- **AND** `environment` is "production" on the live site and "preview" on a pull-request preview

#### Scenario: Running locally
- **WHEN** a developer requests `/api/health` on `npm run dev` with the Supabase values in `.env.local`
- **THEN** the response is HTTP 200 with `"status": "ok"`, `"environment": "development"` and `"commit": "local"`

### Requirement: No secrets in the health response
The health response SHALL contain only the fields listed above. It SHALL NOT include environment secrets, keys, user data, full environment variables or details of a database error.

#### Scenario: Only allowed fields
- **WHEN** `/api/health` is requested
- **THEN** the JSON keys are exactly `status`, `app`, `version`, `commit`, `environment`, `database` and `time`

#### Scenario: Error stays private
- **WHEN** the database check fails
- **THEN** the response says only `"database": "error"`, and the reason appears only in the server log, without keys

### Requirement: Changes are checked before they go live
Every pull request and every push to `main` SHALL run an automated check (lint, regression tests, production build, spec validation). A failing step SHALL mark the check as failed.

#### Scenario: Broken change on a pull request
- **WHEN** a pull request contains code that fails lint, a regression test or the build
- **THEN** the CI check on the pull request is red and names the failing step

#### Scenario: Good change on a pull request
- **WHEN** a pull request passes lint, regression tests, build and spec validation
- **THEN** the CI check on the pull request is green
