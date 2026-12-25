# TASK-08: Device ingestion and offline synchronization

**Task ID:** 08
**Size:** L
**Depends on:** 03, 04, 07
**Suggested branch:** `task/08-offline-synchronization`
**Hardware needed:** Yes (provide simulation so contributors without hardware can still work)
**Safety-critical:** No
**PRD references:** Phase 3, 6, 7; 7.3; 8.8; 11 (ingest); 12.3; 14.5; 15.2; AC-11, AC-12, AC-13

## Objective
Receive, authenticate, validate and store device data with idempotent ingestion, and make the gateway synchronize reliably after outages.

## Scope
**In scope:** `/api/ingest/readings`, `/api/ingest/events`, device authentication, replay protection, gateway sync firmware with retries, delayed-data labelling in the UI, device simulator.

**Out of scope:** New dashboard pages.

## Requirements
- Implement `/api/ingest/readings` and `/api/ingest/events` with device-specific authentication that does not use browser sessions (PRD 11).
- Devices never receive a Supabase service-role key (PRD 10.2). The server-side route performs the privileged write.
- Idempotent ingestion by device event identifier and sequence number (FR-SYNC-003). Replayed or invalid messages are rejected.
- Preserve original device timestamps and store the server-received time separately (FR-SYNC-004, 005).
- Interrupted transfers resume without loss or duplication (FR-SYNC-002). Gateway retries with backoff.
- The dashboard shows delayed, cached and last-synchronized states (FR-SYNC-006, PRD 7.3).
- Per-device rate limiting and support for controlled bursts of delayed records (PRD 15.2).
- Update station_health (battery, signal, last seen, sensor health) on ingestion.
- Provide a device simulator script that posts realistic readings and events, including duplicates and delayed batches.

## Dependencies
Tasks 03, 04, 07 must all be merged first.

## Required skills
backend-architecture, api-development, api-security, database-security, iot-communication, integration-testing (folders: supabase, security-review, testing, lora-communication)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
Treat all device input as untrusted and validate types and ranges before storing.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] Sending the same message twice stores it once and returns a safe response.
- [ ] A batch uploaded after an outage keeps its original timestamps and is shown as delayed.
- [ ] An unauthenticated or revoked device cannot write.
- [ ] A transfer interrupted halfway completes later with no duplicates.
- [ ] Invalid payloads are rejected and nothing is stored.

## Testing requirements
- API tests for authentication, validation, duplicates and rate limiting.
- Integration test with the simulator.
- Gateway outage and recovery test.

## Expected deliverables
- Ingestion endpoints
- Gateway synchronization module
- Device simulator
- Updated docs/API.md
