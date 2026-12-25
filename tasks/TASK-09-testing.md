# TASK-09: Integration, security, failure and field testing

**Task ID:** 09
**Size:** XL
**Depends on:** 06, 07, 08
**Suggested branch:** `task/09-testing`
**Hardware needed:** Yes (provide simulation so contributors without hardware can still work)
**Safety-critical:** Yes (maintainer review is mandatory)
**PRD references:** Phase 7, 8; 14; 16.1 to 16.5; 17; AC-07 to AC-16

## Objective
Prove that the complete chain works from sensor to dashboard, including offline operation and failure cases, and document the results and limits honestly.

## Scope
**In scope:** Unit, integration and end-to-end suites, hardware validation, failure tests, security review, controlled field validation plan and report.

**Out of scope:** New features. Fixes found here are small and each comes with a test.

## Requirements
- Implement the ten-step end-to-end scenario in PRD 16.3 (automated with simulators and, where possible, on hardware).
- Failure tests from PRD 16.4: Internet disconnected, gateway power lost, sensor disconnected, low battery, invalid readings, message loss, duplicates, device restart, delayed synchronization, wrong device credentials.
- Security tests: authentication bypass, authorization by role and endpoint, RLS validation, API abuse, input validation, spoofed and replayed device messages, dependency audit.
- Threat model in docs/SECURITY.md covering the items in PRD 14.5, plus a private vulnerability reporting process.
- Hardware validation: sensor calibration records, siren loudness and Malayalam message clarity in a real environment, battery and solar endurance.
- Field validation plan (PRD 16.5): permissions, technical review of thresholds, community coordination for siren tests, authority coordination. Field trials start in a controlled non-emergency setting.
- docs/TESTING.md with procedures, results, dates, conditions and known limitations. Record measured values for the metrics in PRD 3.2 rather than assumed targets.
- Walk through acceptance criteria AC-01 to AC-16 and record pass, fail or not-yet-testable for each, with evidence.

## Dependencies
Tasks 06, 07, 08 must all be merged first.

## Required skills
integration-testing, end-to-end-testing, security-testing, systematic-debugging, monitoring-observability, verification-before-completion (folders: testing, security-review, hardware-validation)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
Safety-critical. Record actual numbers. Do not claim prediction accuracy or certification (PRD 17 last paragraph). Report vulnerabilities privately to the maintainer.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] The automated end-to-end scenario passes in CI using simulators.
- [ ] The local warning triggers with the network completely disconnected.
- [ ] After reconnection stored events appear in the dashboard exactly once.
- [ ] No high or critical security finding remains open.
- [ ] docs/TESTING.md contains the AC-01 to AC-16 checklist with evidence.

## Testing requirements
- Automated suites in CI.
- Documented manual and field tests.

## Expected deliverables
- Test suites in tests/ and e2e/
- docs/TESTING.md
- docs/SECURITY.md
- Calibration and field data
