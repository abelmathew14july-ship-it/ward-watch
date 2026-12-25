# TASK-06: Local safety engine, siren and Malayalam audio

**Task ID:** 06
**Size:** XL
**Depends on:** 05
**Suggested branch:** `task/06-local-safety-engine`
**Hardware needed:** Yes (provide simulation so contributors without hardware can still work)
**Safety-critical:** Yes (maintainer review is mandatory)
**PRD references:** Phase 5; 5.3; 7.3; 8.5; 8.6; 9.4 (Settings); 15.1; AC-07, AC-08, AC-09

## Objective
Implement the deterministic offline safety engine that evaluates validated readings, maintains warning states, drives the siren and Malayalam audio, and logs every transition locally.

## Scope
**In scope:** src/safety-engine, src/alerts, configuration format and validation, local transition log, manual test mode.

**Out of scope:** Choosing real threshold values. These come from field calibration and expert review, never from contributors.

## Requirements
- States: Normal, Watch, High Risk, Critical Warning, Sensor Fault (FR-WARN-003). These are internal states, not official classifications.
- Rules are fully configuration-driven and tied to a station and location (FR-WARN-004): rainfall intensity, rolling rainfall (FR-WARN-005), soil-moisture trend (FR-WARN-006), combined rules (FR-WARN-007), persistence, hysteresis and cooldown (FR-WARN-008).
- The engine runs with no Internet, no server and no radio.
- A sensor fault is an unknown or degraded condition and is never treated as confirmation of safety (FR-WARN-010).
- Siren and prerecorded Malayalam audio activation with configurable messages, cooldown against repeated activation, activation logging and an authorized manual test mode (FR-ACT-001 to 004).
- Every state transition and activation is stored locally in non-volatile storage and survives power loss (FR-WARN-009).
- Configuration updates are validated before use. An invalid configuration is rejected and the previous valid one stays active.
- Example configuration values must be labelled TEST ONLY in code and docs.
- Decision logic is pure and deterministic so it can be tested exhaustively on a computer.

## Dependencies
Task 05 must be merged first.

## Required skills
embedded-systems, esp32-development, firmware-security, unit-testing, integration-testing, systematic-debugging, verification-before-completion (folders: embedded-systems, esp32-firmware, hardware-validation, testing)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
Safety-critical: the maintainer reviews this task personally. Never invent landslide or flood thresholds. Malayalam audio must be recorded or approved by a native speaker and approved by local authorities before real deployment. Document states, transitions and failure modes in docs/FIRMWARE.md.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] A table-driven test suite covers every state transition, hysteresis and cooldown case.
- [ ] Cutting power mid-event and restarting preserves stored events and returns to a safe state.
- [ ] A sensor fault never reports Normal silently.
- [ ] The siren does not retrigger inside the cooldown window.
- [ ] Impossible configurations (negative duration, reversed threshold order) are rejected.
- [ ] A bench test shows the siren and audio activating offline from a simulated trigger.

## Testing requirements
- Exhaustive host-side state-machine tests.
- Power-loss recovery test.
- Bench test of siren and audio output.

## Expected deliverables
- Safety engine and alerts modules
- Test suite
- Failure-mode documentation
