# TASK-07: Modular communication layer, LoRa and responder gateway

**Task ID:** 07
**Size:** XL
**Depends on:** 05, 06
**Suggested branch:** `task/07-lora-communication`
**Hardware needed:** Yes (provide simulation so contributors without hardware can still work)
**Safety-critical:** Yes (maintainer review is mandatory)
**PRD references:** Phase 6; 7.1 Layer 3; 8.7; 12.3; 12.4; 12.5; 14.5; 16.4; AC-10, AC-11

## Objective
Build the radio-independent communication interface, the LoRa driver, an ESP-NOW driver, the common authenticated message format and the responder gateway firmware.

## Scope
**In scope:** Communication interface and drivers, shared protocol, message authentication and replay protection, acknowledgements and retries, gateway receive, deduplication and local queue, communication comparison document.

**Out of scope:** Server synchronization (task 08). Zigbee, cellular, Wi-Fi, RS485, NB-IoT and satellite drivers are future work, but the interface must not block them.

## Requirements
- A `Communication Interface` with pluggable drivers so the local safety engine never changes when a radio changes (PRD 12.5).
- Implement the LoRa driver (SX1276/SX1278) and the ESP-NOW driver with peer management. Document how Zigbee/XBee, 4G LTE/GSM, NB-IoT/LTE-M, Wi-Fi, RS485 and satellite drivers would plug in, and add a stub or contract test for at least one more driver.
- One common message structure in firmware/shared/protocol: station ID, sequence number, timestamp, event or reading, firmware version, integrity data (FR-LORA-001 to 004).
- Message authentication and replay protection. A CRC alone is not security (PRD 14.5). Keys are never committed.
- Acknowledgements and retries for important warnings (FR-LORA-005). Gateway duplicate detection (FR-LORA-006). Communication failures and signal quality are logged (FR-LORA-008).
- Communication works with no Internet or cellular connectivity (FR-LORA-007).
- Responder gateway receives, validates, identifies stations, deduplicates, stores messages locally when offline and tracks its own health (PRD 12.3).
- docs/FIRMWARE.md or docs/ARCHITECTURE.md contains the comparison of candidate technologies against the ten criteria in PRD 12.5. The final choice is made only after comparative field testing.
- State the applicable Indian radio regulations for each module used (frequency band, power) and keep the check in docs/HARDWARE.md.

## Dependencies
Tasks 05, 06 must all be merged first.

## Required skills
iot-communication, embedded-systems, esp32-development, firmware-security, encryption-data-protection, integration-testing (folders: lora-communication, embedded-systems, esp32-firmware, hardware-validation)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
Safety-critical. Check that each radio is legal to use in India before recommending it. Provide a simulated transport so everything is testable without radios.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] Drivers are modular: switching LoRa to ESP-NOW needs no change in the safety engine (shown by a test).
- [ ] A tampered or replayed message is rejected in a test.
- [ ] Warning messages are retried until acknowledged or the configured limit is reached.
- [ ] The gateway stores messages during an outage and detects duplicates.
- [ ] A warning reaches the gateway with no Internet (hardware or simulated link).
- [ ] The communication comparison document exists and lists the regulatory position.

## Testing requirements
- Unit tests for encoding, authentication, replay rejection and deduplication.
- Link-down and link-up test.
- Range and reliability test procedure, with results if hardware exists.

## Expected deliverables
- firmware/shared/protocol
- Communication drivers
- firmware/responder-gateway
- Comparison and regulatory notes
