-- Development-only identities. These contain no real personal data.
insert into public.profiles (id, full_name, email, role)
values
  ('10000000-0000-4000-8000-000000000001', 'Dev Super Administrator', 'super-admin@ward-watch.test', 'super_administrator'),
  ('10000000-0000-4000-8000-000000000002', 'Dev Disaster Administrator', 'disaster-admin@ward-watch.test', 'disaster_management_administrator'),
  ('10000000-0000-4000-8000-000000000003', 'Dev Ward Operator', 'ward-operator@ward-watch.test', 'ward_operator'),
  ('10000000-0000-4000-8000-000000000004', 'Dev Responder', 'responder@ward-watch.test', 'responder'),
  ('10000000-0000-4000-8000-000000000005', 'Dev Technical Operator', 'technical@ward-watch.test', 'technical_operator'),
  ('10000000-0000-4000-8000-000000000006', 'Dev Read Only Viewer', 'viewer@ward-watch.test', 'read_only_viewer')
on conflict (id) do update
set full_name = excluded.full_name,
    email = excluded.email,
    role = excluded.role;

insert into public.wards (id, ward_number, name, district, local_body)
values
  ('20000000-0000-4000-8000-000000000001', 'W-01', 'TEST Ward One', 'TEST District', 'TEST Local Body'),
  ('20000000-0000-4000-8000-000000000002', 'W-02', 'TEST Ward Two', 'TEST District', 'TEST Local Body')
on conflict (id) do nothing;

insert into public.profile_wards (profile_id, ward_id)
values
  ('10000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000001'),
  ('10000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000001')
on conflict do nothing;

insert into public.stations (
  id,
  station_code,
  name,
  ward_id,
  latitude,
  longitude,
  status,
  firmware_version
)
values
  ('30000000-0000-4000-8000-000000000001', 'WW-TEST-001', 'TEST Edge Station One', '20000000-0000-4000-8000-000000000001', NULL, NULL, 'unregistered', 'TEST'),
  ('30000000-0000-4000-8000-000000000002', 'WW-TEST-002', 'TEST Edge Station Two', '20000000-0000-4000-8000-000000000002', NULL, NULL, 'unregistered', 'TEST')
on conflict (id) do nothing;

insert into public.station_health (station_id, sensor_health)
values (
  '30000000-0000-4000-8000-000000000001',
  '{"status":"TEST ONLY"}'::jsonb
), (
  '30000000-0000-4000-8000-000000000002',
  '{"status":"TEST ONLY"}'::jsonb
);

insert into public.responders (id, profile_id, ward_id, availability)
values
  ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000001', 'available')
on conflict (id) do nothing;

insert into public.responder_contacts (responder_id, contact_phone, contact_email)
values
  ('40000000-0000-4000-8000-000000000001', NULL, 'responder@ward-watch.test')
on conflict (responder_id) do nothing;

insert into public.device_credentials (
  station_id,
  credential_fingerprint,
  created_by
)
values (
  '30000000-0000-4000-8000-000000000001',
  'TEST_ONLY_FINGERPRINT_NOT_A_CREDENTIAL',
  '10000000-0000-4000-8000-000000000001'
)
on conflict (station_id) do nothing;

insert into public.responder_assignments (
  responder_id,
  ward_id,
  assigned_by,
  status
)
values
  ('40000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'assigned')
on conflict do nothing;

insert into public.alerts (
  id,
  station_id,
  ward_id,
  alert_type,
  severity,
  message,
  event_timestamp,
  status
)
values (
  '50000000-0000-4000-8000-000000000001',
  '30000000-0000-4000-8000-000000000001',
  '20000000-0000-4000-8000-000000000001',
  'TEST_ONLY',
  'test',
  'Development test alert - no real warning',
  now(),
  'active'
)
on conflict (id) do nothing;

insert into public.alerts (
  id,
  station_id,
  ward_id,
  alert_type,
  severity,
  message,
  event_timestamp,
  status
)
values (
  '50000000-0000-4000-8000-000000000002',
  '30000000-0000-4000-8000-000000000002',
  '20000000-0000-4000-8000-000000000002',
  'TEST_ONLY',
  'test',
  'Development test alert - no real warning',
  now(),
  'active'
)
on conflict (id) do nothing;

-- TEST ONLY: no real disaster thresholds are seeded.
insert into public.threshold_configs (
  station_id,
  configuration_version,
  configuration,
  created_by,
  approved_by
)
values
  (
    '30000000-0000-4000-8000-000000000001',
    1,
    '{"status":"TEST ONLY","hazards":["landslide","flood","dam-impact"],"values":{},"review_required":true}'::jsonb,
    '10000000-0000-4000-8000-000000000001',
    null
  )
on conflict (station_id, configuration_version) do nothing;
