# TASK-02: Dashboard pages

**Task ID:** 02
**Size:** XL
**Depends on:** 01
**Suggested branch:** `task/02-dashboard-ui`
**Hardware needed:** No
**Safety-critical:** Yes — the additional hazard previews require maintainer review before merge and must not be used operationally.
**PRD references:** Phase 2; 7.3; 9.1 to 9.5; FR-MAP-001 to 004; 15.4; AC-05, AC-06

## Objective

Build all nine dashboard pages from PRD 9.4 and the two requested test-only hazard preview pages against typed data-access fixtures, so the UI can be completed before the backend exists.

## Scope

**In scope:** Overview, Live Monitoring, Flood & Dam, Landslide & Safety, Map View, Station Details, Alert Management, Ward Management, Responder Management, Analytics, Settings (UI), charts, illustrative maps, filters, responsive layouts, all UI states.
**Out of scope:** Real database access and APIs (tasks 03 and 04), device ingestion (task 08), live MQTT/WebSocket feeds, verified reservoir/shelter data, directions to actual camps and camp phone actions.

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
- Flood and landslide thresholds supplied in the request are TEST ONLY and unvalidated; they must never be represented as operational warnings, safe conditions, or evacuation decisions.
- Hazard pages identify fixture data and disconnected MQTT/WebSocket feeds; stale, missing, and faulted measurements are never treated as current or safe.
- Dam fill estimates use fixture values only and are labelled simulated, not a forecast.
- Shelter names, positions, distances, occupancy, facilities, zones, and routes are fictional illustrations. Directions and camp calls are disabled; candidate sites are not described as safe.
- General emergency instructions are informational and defer to local emergency authorities. Emergency contact links use the numbers supplied in the request.

## Dependencies

Task 01 must be merged first.

## Required skills

frontend-development, ui-ux-design, unit-testing, end-to-end-testing (folders: ui-ux-pro-max, vercel-react-best-practices, testing)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance

Show how old each reading is next to it. Use fixtures that include offline stations, delayed data and a sensor fault so those states are visible during development.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria

- [x] All nine PRD pages and both hazard previews render with fixtures at mobile, tablet and desktop widths.
- [x] A fixture station with old data is labelled delayed or stale, not live.
- [x] Every page shows the seven UI states when forced by test fixtures.
- [x] Status is never conveyed by colour alone (checked in tests).
- [x] Accessibility checks pass for the main pages.
- [x] Flood & Dam and Landslide & Safety previews render at mobile, tablet, and desktop sizes and pass automated accessibility checks.
- [x] Supplied risk bands are labeled TEST ONLY and correctly handled as preview tiers; unavailable inputs do not produce a safe classification.
- [x] Fictional map and shelter data are identified as such; camp directions and call actions remain disabled.

## Testing requirements

- Component tests with React Testing Library.
- Playwright tests of navigation and filters.
- Automated accessibility checks.

## Expected deliverables

- Dashboard pages
- Chart and map components
- Fixture data layer
- Screenshots in the PR
