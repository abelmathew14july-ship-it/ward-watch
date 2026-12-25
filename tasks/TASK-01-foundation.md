# TASK-01: Foundation and Google sign-in

**Task ID:** 01
**Size:** L
**Depends on:** none
**Suggested branch:** `task/01-foundation-and-google-signin`
**Hardware needed:** No
**Safety-critical:** No
**PRD references:** Phase 1; 6.1, 6.3, 6.4; FR-AUTH-001, 002, 004; 9.2, 9.3, 9.5; 14.1; AC-01, AC-02

## Objective
Create the Next.js application foundation, the design system, Supabase clients, Google-only sign-in, protected routes and the empty dashboard shell, and get it deployed to Vercel with the full quality gates running.

## Scope
**In scope:** Project scaffold, tooling, design tokens, base components, Supabase clients, Google OAuth, sessions, dashboard shell (layout and navigation only), Vercel deployment, test setup.

**Out of scope:** Database tables and RLS (task 03), real data pages (task 02 and 04), roles management UI (task 04).

## Requirements
- Next.js App Router, React, TypeScript strict, Tailwind CSS (PRD 6.1).
- Design tokens and typography from PRD 9.2 (Inter, 4px spacing scale, status colours with text labels and icons, never colour alone).
- Base components: button, card, badge (status), table, form fields, loading, empty, error and permission-denied states (PRD 9.5).
- Three Supabase clients: browser, server-side SSR, admin client with a server-only secret key that can never be imported by client code.
- Google OAuth through Supabase Auth only. Email/password stays disabled.
- Secure callback handling, server-side session validation, protected routes, sign-out, unauthorized page.
- Dashboard shell with sidebar (Overview, Live Monitoring, Map View, Wards, Stations, Alerts, Responders, Analytics, Settings) and top bar (title, ward selector, search, notifications, profile, sign out) from PRD 9.3. Pages may show placeholder content.
- ESLint, Prettier, TypeScript typecheck, Vitest, React Testing Library, Playwright, Gitleaks and a CI workflow that runs them. `package.json` provides the scripts `lint`, `typecheck`, `test`, `build`, `e2e`.
- Vercel deployment configured. Environment variables documented in docs/SETUP.md and docs/DEPLOYMENT.md.

## Dependencies
None. This task can start immediately.

## Required skills
frontend-development, ui-ux-design, authentication-security, unit-testing, ci-cd-automation, verification-before-completion (folders: ui-ux-pro-max, supabase, vercel-react-best-practices, testing)

See `SKILLS.md` and `.agents/skills/`.

## Implementation guidance
Reuse the conventions of the Polaris site project (same stack, same lint and test setup) wherever you have access to it. Keep secrets in `.env.local` only and update `.env.example`. Follow the folder plan in docs/ARCHITECTURE.md.

Read `AGENTS.md`, `docs/PRD.md` and `docs/ARCHITECTURE.md` before starting.

## Acceptance criteria
- [ ] A user can sign in with Google and sign out.
- [ ] An unauthenticated user opening any dashboard route is redirected to sign-in.
- [ ] The admin client cannot be imported from client code (proved by a test or lint rule).
- [ ] The shell renders correctly at 375px, 768px and 1280px.
- [ ] `npm run lint`, `typecheck`, `test`, `build` and `e2e` pass in CI.
- [ ] The preview deployment on Vercel works.

## Testing requirements
- Vitest tests for session helpers and route protection.
- Playwright test of sign-in redirect and sign-out (OAuth may be mocked).
- Manual check of the mobile layout.

## Expected deliverables
- Working Next.js app
- CI workflow
- Updated `.env.example`
- docs/SETUP.md written
- docs/ARCHITECTURE.md updated with the real folder structure
