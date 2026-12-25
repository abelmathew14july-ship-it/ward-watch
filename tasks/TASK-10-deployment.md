# TASK-10: Deployment, pilot readiness and documentation

**Task ID:** 10
**Size:** M
**Depends on:** 09
**Suggested branch:** `task/10-deployment`
**Hardware needed:** No
**Safety-critical:** No
**PRD references:** Phase 9; 6.1, 6.4; 15.5; 21; AC-16

## Objective
Deploy the dashboard to production, make the prototype demonstration-ready and complete the documentation set.

## Scope
**In scope:** Vercel and Supabase production configuration, monitoring, station registration procedure, backups, documentation.

**Out of scope:** New features.

## Requirements
- Production deployment on Vercel with Supabase. All environment variables documented without values.
- Application error monitoring and device health monitoring (offline, low battery, sensor fault alerts reaching the dashboard).
- Procedure to register and provision a station and a gateway, including credential rotation and revocation.
- Backup and restore procedure for the database.
- All eleven mandatory documents from PRD 21 are complete and match the implementation.
- A demonstration script showing the configured station, the gateway and the dashboard.
- A fresh clone can be set up from docs/SETUP.md alone.

## Dependencies
Task 09 must be merged first.

## Required skills
ci-cd-automation, docker-development, monitoring-observability, verification-before-completion (folders: vercel-react-best-practices, supabase, testing)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
Docker may be used for local development if useful, but no second backend platform is allowed (PRD 6.4).

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] Production smoke tests pass.
- [ ] A new station can be registered and seen online by following the guide.
- [ ] A new contributor completes setup using only docs/SETUP.md.
- [ ] All documents listed in PRD 21 exist and are reviewed.

## Testing requirements
- Smoke tests against the deployed environment.
- Fresh-clone setup test.

## Expected deliverables
- Production deployment
- docs/DEPLOYMENT.md
- Completed documentation
- Demo script
