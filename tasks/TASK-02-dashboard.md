# TASK-02: Dashboard pages

**Task ID:** 02
**Size:** XL
**Depends on:** 01
**Suggested branch:** `task/02-dashboard-ui`
**Hardware needed:** No
**Safety-critical:** No
**PRD references:** Phase 2; 7.3; 9.1 to 9.5; FR-MAP-001 to 004; 15.4; AC-05, AC-06

## Objective
Build all nine dashboard pages from PRD 9.4 against a typed data-access layer that initially uses realistic fixtures, so the UI can be completed before the backend exists.

## Scope
**In scope:** Overview, Live Monitoring, Map View, Station Details, Alert Management, Ward Management, Responder Management, Analytics, Settings (UI), charts, map, filters, responsive layouts, all UI states.

**Out of scope:** Real database access and APIs (tasks 03 and 04), device ingestion (task 08).

## Requirements
- Implement the pages listed in PRD 9.4 with the fields listed there.
- All data comes through a data-access interface (for example `src/lib/data/`) with a fixture implementation. Task 04 swaps in the real implementation without changing the pages.
- Charts for rainfall, rolling rainfall, soil moisture, battery and communication reliability. Historical charts use paginated or aggregated data (PRD 15.2).
- Map with ward boundaries, station markers, selected station panel and distinct active, offline and fault states (FR-MAP-001 to 004). Status uses text and icon, not colour alone.
- Clear distinction between live, delayed, cached and unavailable data. A stale reading is never shown as live (PRD 7.3).
- Every page supports loading, empty, error, success, offline, stale-data and permission-denied states (PRD 9.5).
- Ward filter that applies across pages (FR-WARD-004).
- Keyboard navigation, accessible contrast and screen-reader labels (PRD 15.4).
- Responder contact information is hidden unless the viewer role allows it.

## Dependencies
Task 01 must be merged first.

## Required skills
frontend-development, ui-ux-design, unit-testing, end-to-end-testing (folders: ui-ux-pro-max, vercel-react-best-practices, testing)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
Show how old each reading is next to it. Use fixtures that include offline stations, delayed data and a sensor fault so those states are visible during development.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] All nine pages render with fixtures at mobile, tablet and desktop widths.
- [ ] A fixture station with old data is labelled delayed or stale, not live.
- [ ] Every page shows the seven UI states when forced by test fixtures.
- [ ] Status is never conveyed by colour alone (checked in tests).
- [ ] Accessibility checks pass for the main pages.

## Testing requirements
- Component tests with React Testing Library.
- Playwright tests of navigation and filters.
- Automated accessibility checks.

## Expected deliverables
- Dashboard pages
- Chart and map components
- Fixture data layer
- Screenshots in the PR
