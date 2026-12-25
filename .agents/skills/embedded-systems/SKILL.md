---
name: embedded-systems
description: Rules for embedded code in Ward Watch firmware: hardware abstraction, determinism, power, storage.
---

# Embedded systems

- Put hardware access behind small interfaces so logic runs in host-side tests.
- No dynamic memory growth in the safety path. No blocking calls in the safety loop.
- Use a watchdog and recover from recoverable faults.
- Store critical events in non-volatile storage and handle sudden power loss.
- Keep pins and constants in one configuration header.
- Every public function that touches the safety path has a test.
