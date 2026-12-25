---
name: esp32-firmware
description: How to structure the ESP32 firmware for Ward Watch with PlatformIO.
---

# ESP32 firmware

- Follow the folder layout in PRD 12.1: `ward-edge-station`, `responder-gateway`, `shared`.
- Use PlatformIO with a `native` environment for host tests and an `esp32` environment for hardware.
- Keep the safety engine free of Arduino or ESP-IDF headers.
- Credentials and keys come from provisioned storage, never from source files.
- Print structured logs with firmware version and sequence number.
- Record the framework decision in docs/FIRMWARE.md.
