---
name: testing
description: Testing rules for Ward Watch web and firmware code.
---

# Testing

- Web: Vitest, React Testing Library, Playwright. Firmware: host-side tests in PlatformIO `native`.
- Test allowed and denied cases for every authorization rule.
- Table-driven tests for state machines and thresholds.
- Failure tests: Internet down, sensor removed, duplicates, restarts, wrong credentials.
- Never weaken a check to make a change pass.
