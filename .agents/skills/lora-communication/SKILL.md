---
name: lora-communication
description: Modular communication drivers and message security for Ward Watch (LoRa, ESP-NOW and others).
---

# Communication layer

- Code against the Communication Interface (PRD 12.5). Drivers: LoRa, ESP-NOW first; Zigbee, cellular, Wi-Fi, RS485 later.
- One message format for all drivers: station ID, sequence number, timestamp, payload, firmware version, authentication tag.
- Authenticate and protect against replay. A CRC alone is not enough.
- Warnings use acknowledgements and retries. Gateways deduplicate.
- Log failures and signal quality.
- Check Indian radio regulations before using any module.
- Provide a simulated transport for tests.
