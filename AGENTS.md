# AGENTS.md

Rules for every contributor and AI agent working on Ward Watch.

## Before you start
1. Read `docs/PRD.md` and `docs/ARCHITECTURE.md`.
2. Read your task file in `tasks/` and the skills it lists (`SKILLS.md`, `.agents/skills/`).
3. Check that every task under "Depends on" is merged. If not, stop and say so.
4. Plan first. Write the plan before changing files.

## While working
- Do only your task. No unrelated refactors and no starting the next task.
- Keep the fixed stack: Next.js App Router, React, TypeScript strict, Tailwind, Supabase (Auth, PostgreSQL, Realtime, RLS, Storage), Vercel, GitHub Actions. ESP32 firmware with PlatformIO. Do not add a second backend platform.
- Do not weaken ESLint, Prettier, TypeScript, Vitest, Playwright, Gitleaks or build checks to make a change pass.
- Write tests with the code. Firmware logic must be testable without hardware.
- Database changes only through Supabase migrations.
- Keep docs in step with the code.

## Security
- Never commit secrets or real credentials. Use `.env.local` and update `.env.example`.
- The Supabase admin client is server-only. Devices never get a service-role key.
- Enforce permissions with RLS and server checks, not only in the UI.
- Treat all device input as untrusted. Validate it.
- A CRC is not authentication.
- Report vulnerabilities privately to the maintainer.

## Safety (this is a disaster-warning project)
- Never invent landslide or flood thresholds. Real values come from field calibration and expert review. Example values are labelled TEST ONLY.
- Local warnings must work without Internet or cloud.
- A sensor fault is never treated as safe.
- A stale reading is never shown as live.
- Automated alerts are Ward Watch alerts, never official government warnings or evacuation orders.
- An acknowledged alert is not a resolved alert.
- Do not claim accuracy, reliability or certification that has not been measured.
- Safety-critical tasks (marked in the task file) need maintainer review before merge.

## Before you finish
Go through every acceptance criterion in the task file and report each as passed or failed with evidence. Run lint, typecheck, tests and build when code exists. Then open a pull request using the template, with `Closes #<issue>`.

## Skills
See `SKILLS.md` and `skills-lock.json`. Use the skills named in your task file.
