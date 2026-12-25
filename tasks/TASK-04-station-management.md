# TASK-04: Ward, station, alert and responder APIs

**Task ID:** 04
**Size:** L
**Depends on:** 02, 03
**Suggested branch:** `task/04-station-management`
**Hardware needed:** No
**Safety-critical:** No
**PRD references:** Phase 3; 8.2, 8.3, 8.9; 11; 14.4; FR-WARD-001 to 004; FR-STATION-001 to 006; FR-ALERT-001 to 005; FR-AUTH-005; AC-03, AC-06, AC-14

## Objective
Implement the validated application APIs and connect the dashboard to real data for wards, stations, readings history, alerts, acknowledgements and responders.

## Scope
**In scope:** API routes from PRD 11 except ingestion, real data-access implementation, user and role management, threshold configuration UI, audit entries.

**Out of scope:** Device ingestion endpoints (task 08).

## Requirements
- Implement `/api/wards`, `/api/stations`, `/api/stations/[id]`, `/api/stations/[id]/readings`, `/api/alerts`, `/api/alerts/[id]/acknowledge`, `/api/analytics`, `/api/health` (PRD 11).
- Validated request and response schemas, server-side authorization, rate limiting, safe database error handling, no secrets in responses.
- Ward fields: name, number, district, local body, boundary, description, status (FR-WARD-002). Station fields from FR-STATION-002.
- Registering a station creates a unique device identity and a device credential shown once and stored hashed.
- Detect stations that have not synchronized within their health-reporting interval (FR-STATION-005). Record battery health and sensor faults (FR-STATION-006).
- Alert acknowledgement is recorded and does NOT mark the alert resolved. Device-generated warnings are shown separately from human decisions (FR-ALERT-005).
- Account management: administrators manage user access and role assignments (FR-AUTH-005).
- Threshold configuration is versioned, needs an approver and is audit-logged. Remote device commands are authenticated, authorized and logged (FR-ACT-006).
- Replace the fixture data layer from task 02 with the real one. Realtime updates through Supabase Realtime.

## Dependencies
Tasks 02, 03 must all be merged first.

## Required skills
backend-architecture, api-development, api-security, authorization-rbac, frontend-development, unit-testing (folders: supabase, security-review, testing)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
Authorization is enforced by RLS and server checks, never only in the UI. Document every endpoint in docs/API.md.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] A Ward Operator can manage only their own ward's stations.
- [ ] A Read-Only Viewer cannot change anything, even by calling the API directly.
- [ ] Acknowledging an alert leaves it open until an authorized role resolves it.
- [ ] Every administrative write creates an audit log entry.
- [ ] Invalid input returns a clear 4xx response, never a 500.
- [ ] The dashboard pages work with real data and keep all seven UI states.

## Testing requirements
- API tests for validation, authorization and rate limiting.
- Playwright tests for ward and station creation and alert acknowledgement.

## Expected deliverables
- API routes
- Real data-access layer
- docs/API.md
