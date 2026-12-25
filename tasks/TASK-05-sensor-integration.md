# TASK-05: ESP32 firmware foundation and sensor integration

**Task ID:** 05
**Size:** L
**Depends on:** none
**Suggested branch:** `task/05-esp32-sensor-integration`
**Hardware needed:** Yes (provide simulation so contributors without hardware can still work)
**Safety-critical:** No
**PRD references:** Phase 4; 6.2; 8.4; 9; 12.1, 12.2; 13.3; FR-SENSOR-001 to 008; FR-STATION-006; AC-04

## Objective
Create the firmware project and read rainfall, soil moisture and battery voltage reliably with validation, timestamps, local buffering and a hardware-free simulation mode.

## Scope
**In scope:** firmware/ward-edge-station sensors, power and storage modules, firmware/shared types and validation, simulator, calibration hooks, host-side tests.

**Out of scope:** Safety decisions (task 06), radio (task 07).

## Requirements
- Follow the structure of PRD 12.1 using PlatformIO. Record the framework choice (Arduino or ESP-IDF) and the reason in docs/FIRMWARE.md.
- Rainfall from a tipping-bucket gauge over configurable windows. Raw rainfall (mm) and calculated intensity are kept separate.
- Soil-moisture readings with calibration support and configurable sampling intervals (FR-SENSOR-004).
- Validation of every reading. Missing, invalid, out-of-range and disconnected-sensor conditions are identified and flagged, never silently reported as good data (FR-SENSOR-005, 006).
- Battery voltage monitoring and low-battery detection, power-loss recovery and safe startup.
- Timestamps on every reading and a monotonically increasing sequence number.
- Local storage of readings on microSD (or a documented alternative) so data survives outages.
- Simulation mode feeding scripted readings so contributors without hardware can run the logic and tests.
- Hardware access sits behind small interfaces so logic is testable on a normal computer. No hard-coded pins in logic files.
- Design allows additional sensors later (FR-SENSOR-008).

## Dependencies
None. This task can start immediately.

## Required skills
embedded-systems, esp32-development, sensor-integration, firmware-security, unit-testing (folders: embedded-systems, esp32-firmware, hardware-validation, testing)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
Write the wiring, pins and sensor list in docs/HARDWARE.md as you build, including photos if you have the hardware.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] Readings are produced at the configured interval on hardware or in simulation.
- [ ] Unplugging a sensor produces a sensor-fault indication, not a zero or a stale value.
- [ ] Host-side unit tests for validation and rainfall-window calculation pass in CI.
- [ ] Readings buffered while storage is the only sink survive a restart.
- [ ] docs/HARDWARE.md and docs/FIRMWARE.md describe what was actually built.

## Testing requirements
- Host-side unit tests (no hardware).
- Bench test notes or logs if hardware is available.

## Expected deliverables
- firmware/ward-edge-station
- firmware/shared
- Simulator
- docs/HARDWARE.md
- docs/FIRMWARE.md
- Firmware CI job
