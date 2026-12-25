---
name: security-review
description: Security checklist for Ward Watch changes.
---

# Security review

- Authentication: Google OAuth only, server-side session checks.
- Authorization: RLS and server checks for every endpoint and role.
- Secrets: none in the repository; service-role key server-only.
- Devices: unique identity, authenticated messages, replay protection, rate limits.
- Inputs: validate everything, especially device data.
- Logging: audit security-relevant actions.
- Vulnerabilities are reported privately to the maintainer.
