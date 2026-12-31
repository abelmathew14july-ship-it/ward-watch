# Architecture

See `docs/PRD.md` section 7 for the full description.

## Layers
1. Physical sensing: rainfall, soil moisture, battery, optional extra sensors.
2. Edge processing: ESP32, validation, deterministic safety engine, local storage, siren and audio.
3. Communication: modular drivers (LoRa and ESP-NOW first), gateway, synchronization.
4. Central platform: Next.js, Supabase (Auth, PostgreSQL, Realtime, RLS), dashboard.

## Data flow
```
Sensors -> ESP32 -> safety engine -> siren / Malayalam audio
                 |-> local storage (microSD)
                 |-> Communication Interface -> driver -> responder gateway
                                                  |-> Internet -> /api/ingest -> Supabase -> dashboard
```

## Planned folders
```
src/        Next.js app (app, components, hooks, lib, types)
firmware/   ward-edge-station, responder-gateway, shared
supabase/   migrations, seed.sql
e2e/        Playwright tests
tests/      unit, integration, hardware
docs/       documentation
```

## Task 1 web structure
```
src/app/
  (dashboard)/       authenticated dashboard shell and placeholder routes
  auth/              Supabase OAuth callback and sign-out routes
  sign-in/           Google-only sign-in page
  unauthorized/      permission-denied page
src/components/      dashboard shell and reusable UI states
src/lib/auth/        route-protection helpers
src/lib/supabase/    browser, server-side SSR and server-only admin clients
tests/               Vitest and React Testing Library setup
e2e/                 Playwright browser tests
```

## Fixed constraints (PRD 6.4)
- Supabase is the only backend platform. Vercel hosts the web app.
- Devices never need the cloud for local safety operation.
- Devices never hold a Supabase service-role key.

## Decisions log
| Date | Decision | Reason | Task |
|---|---|---|---|
| | Firmware framework (Arduino or ESP-IDF) | | 05 |
| | First communication drivers | LoRa and ESP-NOW behind one interface | 07 |
| | Final field communication technology | After comparative field testing | 09 |
