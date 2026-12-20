# service-health Specification

## Purpose

Lets people, CI and monitors check that the deployed PrepPilot backend is running and which version it serves, and makes sure a broken site or a broken change gets noticed.

## Requirements

### Requirement: Health endpoint
The backend SHALL answer `GET /api/health` with HTTP 200 and a JSON body containing `status` ("ok"), `app` ("preppilot"), `version`, `commit`, `environment` and `time` (ISO 8601).

#### Scenario: Healthy deployment
- **WHEN** anyone requests `/api/health` on the live site
- **THEN** the response is HTTP 200 with `"status": "ok"` and `"app": "preppilot"`
- **AND** `environment` is "production" on the live site and "preview" on a pull-request preview

#### Scenario: Running locally
- **WHEN** a developer requests `/api/health` on `npm run dev`
- **THEN** the response is HTTP 200 with `"status": "ok"`, `"environment": "development"` and `"commit": "local"`

### Requirement: Live answer, never cached
The health response SHALL be produced at request time and SHALL NOT be cached by the server, the CDN or the browser.

#### Scenario: Fresh time on every call
- **WHEN** `/api/health` is requested twice, a second or more apart
- **THEN** the two `time` values differ
- **AND** the response carries `Cache-Control: no-store`

### Requirement: No secrets in the health response
The health response SHALL contain only the fields listed above. It SHALL NOT include environment secrets, keys, user data or full environment variables.

#### Scenario: Only allowed fields
- **WHEN** `/api/health` is requested
- **THEN** the JSON keys are exactly `status`, `app`, `version`, `commit`, `environment` and `time`

### Requirement: Changes are checked before they go live
Every pull request and every push to `main` SHALL run an automated check (lint, production build, spec validation). A failing step SHALL mark the check as failed.

#### Scenario: Broken change on a pull request
- **WHEN** a pull request contains code that fails lint or the build
- **THEN** the CI check on the pull request is red and names the failing step

#### Scenario: Good change on a pull request
- **WHEN** a pull request passes lint, build and spec validation
- **THEN** the CI check on the pull request is green

### Requirement: Scheduled live health check
The live site's `/api/health` SHALL be checked automatically at least every 3 hours and on demand. A check that does not get HTTP 200 with `"status": "ok"` SHALL fail, so that the owner is notified.

#### Scenario: Site is healthy
- **WHEN** the scheduled check runs and the live site answers 200 with `"status": "ok"`
- **THEN** the check run succeeds

#### Scenario: Site is down or unhealthy
- **WHEN** the scheduled check runs and the site answers with an error, times out or reports a status other than "ok"
- **THEN** the check run fails and shows the response it received
