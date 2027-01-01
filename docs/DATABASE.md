# Database

Ward Watch uses PostgreSQL through Supabase. Schema changes are added only as
Supabase migrations under `supabase/migrations/`.

## Roles

The database defines these application roles:

- `super_administrator`
- `disaster_management_administrator`
- `ward_operator`
- `responder`
- `technical_operator`
- `read_only_viewer`

Authorization is enforced with Row Level Security. Admin helper functions use
`auth.uid()` and profile ward membership. Devices must never receive the
Supabase service-role key.

## Ward, station, and responder model

```mermaid
erDiagram
  PROFILES ||--o{ PROFILE_WARDS : belongs_to
  WARDS ||--o{ PROFILE_WARDS : contains
  WARDS ||--o{ STATIONS : contains
  STATIONS ||--o{ SENSOR_READINGS : reports
  STATIONS ||--o{ STATION_HEALTH : reports
  STATIONS ||--o{ THRESHOLD_CONFIGS : configured_by
  WARDS ||--o{ ALERTS : receives
  STATIONS ||--o{ ALERTS : produces
  ALERTS ||--o{ ALERT_ACKNOWLEDGEMENTS : acknowledged_by
  PROFILES ||--o{ ALERT_ACKNOWLEDGEMENTS : acknowledges
  PROFILES ||--o| RESPONDERS : is
  RESPONDERS ||--o| RESPONDER_CONTACTS : has
  RESPONDERS ||--o{ RESPONDER_ASSIGNMENTS : assigned
  WARDS ||--o{ RESPONDER_ASSIGNMENTS : scope
  STATIONS ||--o{ DEVICE_CREDENTIALS : identified_by
  STATIONS ||--o{ DEVICE_COMMANDS : receives
  STATIONS ||--o{ DEVICE_MESSAGE_IDS : de_duplicates
  PROFILES ||--o{ AUDIT_LOGS : performs
```

`responder_contacts` is separate from `responders` so personal contact details
can be restricted to the responder and administrators. `profile_wards` maps
ward operators and technical staff to their authorized wards.
`responder_assignments` is the responder-specific ward scope.

## Immutable history

Sensor readings, alerts, alert acknowledgements, and audit logs cannot be
deleted through the database triggers. Alert acknowledgements cannot be edited.
Ordinary users cannot update or delete alerts. Alert status changes are
restricted to administrators. The `source` field distinguishes device-generated
alerts from human-authorized alerts; human-authorized entries record their
creator separately.

## Threshold versions

Each threshold configuration is station-specific and versioned by
`(station_id, configuration_version)`. It is created pending approval and its
configuration content is immutable while pending. A different administrator
must approve it in a separate update; approval records the approver and a
server-generated timestamp. Approved configurations are immutable; create a
new version for any changes. The seeded configuration is explicitly TEST ONLY,
pending approval, and contains no values.

Disaster-specific fields are deliberately generic:

- Landslide and slope-hazard work may use rainfall, soil moisture, ground
  displacement and site-specific expert configuration.
- Flood and dam-impact work may use water level and drainage observations.
- Dam-impact fields must not be interpreted as dam safety, release, evacuation
  or official warning decisions.
- No landslide, flood or dam threshold is defined in the database. Those values
  require field calibration and technical/professional review.

## Device identifiers

`sensor_readings.event_identifier` and
`(station_id, message_id)` in `device_message_ids` prevent duplicate event
processing. CRC or network identifiers are not authentication. Device
credentials store a fingerprint only, and replay protection is a database
constraint rather than a substitute for device authentication.

## Development seed

`supabase/seed.sql` creates synthetic users for all six roles, two test wards,
two test stations, a responder assignment and empty TEST-ONLY threshold
configuration. It contains no real names, addresses, phone numbers or credentials.
Multiple synthetic Google-style profile emails are seeded for development.
Actual authentication still requires matching Google OAuth users through Supabase.

## Tests

Run:

```bash
supabase start
supabase db reset
supabase test db
```

The pgTAP suite proves RLS coverage, role allowed/denied access, responder
contact restrictions, duplicate event rejection and non-deletion of alerts.
