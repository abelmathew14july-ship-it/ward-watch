# TASK-03: Database, RLS and audit logging

**Task ID:** 03
**Size:** L
**Depends on:** 01
**Suggested branch:** `task/03-supabase-database`
**Hardware needed:** No
**Safety-critical:** No
**PRD references:** Phase 3; 10; 14.2 to 14.4; FR-AUTH-003, 005; FR-ALERT-006; AC-13, AC-15

## Objective
Create the PostgreSQL schema through Supabase migrations, enforce role-based access with Row Level Security and record security-relevant actions in audit logs.

## Scope
**In scope:** Migrations, indexes, constraints, RLS policies, roles, helper functions, seed data for development, RLS tests, audit logging.

**Out of scope:** API endpoints (task 04), ingestion (task 08).

## Requirements
- Tables from PRD 10.1: profiles, wards, stations, sensor_readings, alerts, alert_acknowledgements, responders, station_health, threshold_configs, audit_logs, device_commands. Add tables for responder assignments, device credentials and device message IDs only where needed, and document why.
- UUID primary keys, foreign keys, UTC timestamptz, indexes for time-series queries, unique constraints for station codes and device event identifiers (PRD 10.2).
- Roles: Super Administrator, Disaster Management Administrator, Ward Operator, Responder, Technical Operator, Read-Only Viewer (FR-AUTH-003).
- RLS enabled on every user-accessible table with policies for ward-level access, assigned-responder access, read-only viewers and administrators (PRD 14.2).
- Ordinary users cannot update or delete historical alerts, readings or audit logs (FR-ALERT-006).
- Access to responders' personal contact information is restricted (PRD 14.3).
- Audit logging of role changes, station registration, threshold configuration changes, alert acknowledgements, device command requests and administrative changes (PRD 14.4).
- No Supabase service-role key is ever given to devices (PRD 10.2).
- Development seed in `supabase/seed.sql`, including multiple admin sign-in options through seeding. No real personal data.

## Dependencies
Task 01 must be merged first.

## Required skills
database-design, database-security, authorization-rbac, security-testing, unit-testing (folders: supabase, security-review, testing)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
For every policy write a test that proves both the allowed and the denied case. Document the schema and an ER diagram in docs/DATABASE.md. Threshold configs are versioned and require an approver.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] `supabase db reset` builds the schema from migrations without errors.
- [ ] An automated test shows RLS is enabled on every table in the public schema.
- [ ] For each role there is a passing allowed-access test and a passing denied-access test.
- [ ] Inserting a duplicate device event identifier is rejected.
- [ ] An ordinary user cannot delete an alert (test).

## Testing requirements
- pgTAP or equivalent RLS tests.
- Migration reset test in CI.

## Expected deliverables
- supabase/migrations
- supabase/seed.sql
- RLS test suite
- docs/DATABASE.md
