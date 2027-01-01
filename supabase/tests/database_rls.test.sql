begin;
create extension if not exists pgtap;
select plan(36);

-- All public user tables must have RLS enabled.
select is(
  (
    select count(*)
    from pg_tables
    where schemaname = 'public'
      and not exists (
        select 1
        from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public'
          and c.relname = pg_tables.tablename
          and c.relrowsecurity
      )
  ),
  0::bigint,
  'RLS is enabled on every table in the public schema'
);

-- Super administrator: can read wards, update profiles, but cannot write audit records directly.
set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select ok(
  exists (select 1 from public.wards),
  'super administrator can read wards'
);
select lives_ok(
  $$update public.profiles set full_name = full_name where id = '10000000-0000-4000-8000-000000000003'$$,
  'super administrator can update profiles'
);
select throws_ok(
  $$insert into public.audit_logs (action, resource_type)
    values ('test', 'test')$$,
  null,
  null,
  'super administrator cannot directly insert audit logs'
);
select lives_ok(
  $$insert into public.threshold_configs (
      station_id, configuration_version, configuration, created_by
    ) values (
      '30000000-0000-4000-8000-000000000001',
      2,
      '{"status":"TEST ONLY","values":{}}'::jsonb,
      '10000000-0000-4000-8000-000000000001'
    )$$,
  'administrator can stage a pending threshold configuration for approval'
);

-- Disaster administrator: allowed ward insert; denied direct audit insertion.
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
select lives_ok(
  $$insert into public.wards (id, ward_number, name, district, local_body)
    values ('20000000-0000-4000-8000-000000000099', 'W-DENY', 'TEST', 'TEST', 'TEST')$$,
  'disaster administrator can manage wards'
);
select throws_ok(
  $$insert into public.audit_logs (action, resource_type)
    values ('test', 'test')$$,
  null,
  null,
  'disaster administrator cannot directly insert audit logs'
);

-- Ward operator: allowed own ward, denied another ward.
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
select ok(
  exists (
    select 1 from public.wards
    where id = '20000000-0000-4000-8000-000000000001'
  ),
  'ward operator can read assigned ward'
);
select is(
  (
    select count(*)
    from public.wards
    where id = '20000000-0000-4000-8000-000000000002'
  ),
  0::bigint,
  'ward operator cannot read another ward'
);
select lives_ok(
  $$insert into public.alert_acknowledgements (alert_id, user_id, acknowledgement)
    values (
      '50000000-0000-4000-8000-000000000001',
      '10000000-0000-4000-8000-000000000003',
      'TEST acknowledged'
    )$$,
  'ward operator can acknowledge an alert in their ward'
);
select throws_ok(
  $$insert into public.alert_acknowledgements (alert_id, user_id, acknowledgement)
    values (
      '50000000-0000-4000-8000-000000000002',
      '10000000-0000-4000-8000-000000000003',
      'TEST cross-ward acknowledgement'
    )$$,
  '42501',
  null,
  'ward operator cannot acknowledge an alert in another ward'
);
-- Responder: allowed assigned ward, denied unassigned ward.
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
select ok(
  exists (
    select 1 from public.wards
    where id = '20000000-0000-4000-8000-000000000001'
  ),
  'responder can read assigned ward'
);
select is(
  (
    select count(*)
    from public.wards
    where id = '20000000-0000-4000-8000-000000000002'
  ),
  0::bigint,
  'responder cannot read unassigned ward'
);

-- Technical operator: allowed station health diagnostics, denied profile role changes.
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000005', true);
select ok(
  exists (
    select 1 from public.station_health
    where station_id = '30000000-0000-4000-8000-000000000001'
  ),
  'technical operator can read assigned station diagnostics'
);
select is(
  (
    select count(*)
    from public.station_health
    where station_id = '30000000-0000-4000-8000-000000000002'
  ),
  0::bigint,
  'technical operator cannot read another ward diagnostics'
);
select throws_ok(
  $$update public.profiles
    set role = 'super_administrator'
    where id = '10000000-0000-4000-8000-000000000005'$$,
  null,
  null,
  'technical operator cannot change their own role'
);
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select results_eq(
  $$update public.device_credentials
    set revoked_at = now()
    where station_id = '30000000-0000-4000-8000-000000000001'
    returning station_id$$,
  $$select '30000000-0000-4000-8000-000000000001'::uuid$$,
  'administrator can revoke a credential for the seeded station'
);
select throws_ok(
  $$update public.device_credentials
    set revoked_at = null
    where station_id = '30000000-0000-4000-8000-000000000001'$$,
  'P0001',
  null,
  'revoked device credential cannot be re-enabled'
);
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select is(
  (
    select count(*)
    from public.device_credentials
    where station_id = '30000000-0000-4000-8000-000000000001'
      and revoked_at is not null
  ),
  1::bigint,
  'device credential remains revoked after attempted reactivation'
);

-- Only a different administrator can approve a pending threshold configuration.
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select throws_ok(
  $$insert into public.threshold_configs (
      station_id, configuration_version, configuration,
      created_by, approved_by, approval_status, approved_at
    ) values (
      '30000000-0000-4000-8000-000000000001',
      3,
      '{"status":"TEST ONLY","values":{}}'::jsonb,
      '10000000-0000-4000-8000-000000000001',
      '10000000-0000-4000-8000-000000000002',
      'approved',
      now()
    )$$,
  'P0001',
  null,
  'threshold configuration cannot be approved during insertion'
);
select throws_ok(
  $$update public.threshold_configs
    set approval_status = 'approved',
        approved_by = '10000000-0000-4000-8000-000000000001'
    where station_id = '30000000-0000-4000-8000-000000000001'
      and configuration_version = 2$$,
  'P0001',
  null,
  'threshold creator cannot approve their own configuration'
);
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
select lives_ok(
  $$update public.threshold_configs
    set approval_status = 'approved',
        approved_by = '10000000-0000-4000-8000-000000000002'
    where station_id = '30000000-0000-4000-8000-000000000001'
      and configuration_version = 2$$,
  'a different administrator can approve the pending configuration'
);
select ok(
  exists (
    select 1
    from public.threshold_configs
    where station_id = '30000000-0000-4000-8000-000000000001'
      and configuration_version = 2
      and approval_status = 'approved'
      and approved_at is not null
  ),
  'approval records the approver and server timestamp'
);
select ok(
  exists (
    select 1
    from public.audit_logs
    where resource_type = 'threshold_config'
      and resource_id = (
        select id
        from public.threshold_configs
        where station_id = '30000000-0000-4000-8000-000000000001'
          and configuration_version = 2
      )
      and action = 'threshold_configuration_change'
  ),
  'threshold approval is recorded in the audit log'
);
select results_eq(
  $$update public.threshold_configs
    set configuration = '{"status":"TEST ONLY","values":{"changed":true}}'::jsonb
    where station_id = '30000000-0000-4000-8000-000000000001'
      and configuration_version = 2
    returning id$$,
  $$select id
    from public.threshold_configs
    where false$$,
  'approved threshold configurations cannot be changed'
);
select is(
  (
    select configuration
    from public.threshold_configs
    where station_id = '30000000-0000-4000-8000-000000000001'
      and configuration_version = 2
  ),
  '{"status":"TEST ONLY","values":{}}'::jsonb,
  'approved threshold configuration content remains unchanged'
);

-- Read-only viewer: allowed ward read, denied ward creation.
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000006', true);
select ok(
  exists (select 1 from public.wards),
  'read-only viewer can read wards'
);
select throws_ok(
  $$insert into public.wards (ward_number, name, district, local_body)
    values ('W-DENIED', 'TEST', 'TEST', 'TEST')$$,
  null,
  null,
  'read-only viewer cannot create wards'
);

-- Sensitive responder contact: ward operator and responder cannot read it.
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
select is(
  (select count(*) from public.responder_contacts),
  0::bigint,
  'ward operator cannot read responder contact records'
);
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
select ok(
  exists (
    select 1
    from public.responder_contacts
    where responder_id = '40000000-0000-4000-8000-000000000001'
  ),
  'responder can read their own contact record'
);

-- Ordinary users cannot delete alerts.
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
select throws_ok(
  $$delete from public.alerts
    where id = '50000000-0000-4000-8000-000000000001'$$,
  '42501',
  null,
  'ordinary responder cannot delete an alert'
);
select ok(
  exists (
    select 1
    from public.alerts
    where id = '50000000-0000-4000-8000-000000000001'
  ),
  'historical alert remains present after denied delete'
);
select results_eq(
  $$update public.alerts
    set message = 'Tampered test message'
    where id = '50000000-0000-4000-8000-000000000001'
    returning id$$,
  $$select id from public.alerts where false$$,
  'ordinary responder cannot update an alert'
);

-- Replay protection rejects duplicate device event identifiers.
reset role;
select throws_ok(
  $$insert into public.responder_assignments (responder_id, ward_id)
    values (
      '40000000-0000-4000-8000-000000000001',
      '20000000-0000-4000-8000-000000000002'
    )$$,
  '23503',
  null,
  'responder assignment ward must match the responder ward'
);
select lives_ok(
  $$insert into public.sensor_readings (
      station_id, device_timestamp, event_identifier, data_quality
    ) values (
      '30000000-0000-4000-8000-000000000001',
      now(),
      'duplicate-event-test',
      'good'
    )$$,
  'first device event identifier is accepted'
);
select throws_ok(
  $$insert into public.sensor_readings (
      station_id, device_timestamp, event_identifier, data_quality
    ) values (
      '30000000-0000-4000-8000-000000000001',
      now(),
      'duplicate-event-test',
      'good'
    )$$,
  '23505',
  null,
  'duplicate device event identifier is rejected'
);

select * from finish();
rollback;
