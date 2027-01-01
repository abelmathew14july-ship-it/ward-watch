create or replace function public.require_threshold_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.approved_by is null then
    raise exception 'threshold configuration requires an approver';
  end if;
  if new.approved_by = new.created_by then
    raise exception 'threshold configuration creator cannot approve it';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = new.approved_by
      and p.role in (
        'super_administrator',
        'disaster_management_administrator'
      )
  ) then
    raise exception 'threshold approver must be an administrator';
  end if;

  return new;
end;
$$;

create trigger threshold_configs_require_approval
before insert or update on public.threshold_configs
for each row execute function public.require_threshold_approval();

create or replace function public.prevent_historical_mutation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  raise exception 'historical % records cannot be modified', tg_table_name;
  return null;
end;
$$;

create trigger sensor_readings_prevent_delete
before delete on public.sensor_readings
for each row execute function public.prevent_historical_mutation();

create trigger alerts_prevent_delete
before delete on public.alerts
for each row execute function public.prevent_historical_mutation();

create trigger alert_acknowledgements_prevent_mutation
before update or delete on public.alert_acknowledgements
for each row execute function public.prevent_historical_mutation();

create trigger audit_logs_prevent_mutation
before update or delete on public.audit_logs
for each row execute function public.prevent_historical_mutation();

create or replace function public.write_audit_log(
  p_action text,
  p_resource_type text,
  p_resource_id uuid,
  p_metadata jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  audit_id uuid;
begin
  insert into public.audit_logs (
    user_id,
    action,
    resource_type,
    resource_id,
    metadata
  )
  values (
    auth.uid(),
    p_action,
    p_resource_type,
    p_resource_id,
    coalesce(p_metadata, '{}'::jsonb)
  )
  returning id into audit_id;

  return audit_id;
end;
$$;

revoke all on function public.current_app_role() from public, anon;
revoke all on function public.is_administrator() from public, anon;
revoke all on function public.can_access_ward(uuid) from public, anon;
revoke all on function public.is_assigned_responder(uuid) from public, anon;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.is_administrator() to authenticated;
grant execute on function public.can_access_ward(uuid) to authenticated;
grant execute on function public.is_assigned_responder(uuid) to authenticated;
revoke all on function public.write_audit_log(text, text, uuid, jsonb) from public, anon, authenticated;

create or replace function public.audit_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and new.role is distinct from old.role then
    perform public.write_audit_log(
      'role_change',
      'profile',
      new.id,
      jsonb_build_object('old_role', old.role, 'new_role', new.role)
    );
  end if;
  return new;
end;
$$;

create trigger profiles_audit_role_change
after update on public.profiles
for each row execute function public.audit_profile_role_change();

create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() is distinct from 'service_role'
    and new.role is distinct from old.role
    and not public.is_administrator()
  then
    raise exception 'only administrators can change profile roles';
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() is distinct from 'service_role'
    and not public.is_administrator()
    and (
      new.id is distinct from old.id
      or new.email is distinct from old.email
      or new.role is distinct from old.role
      or new.created_at is distinct from old.created_at
    )
  then
    raise exception 'users may only update their profile name';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_update
before update on public.profiles
for each row execute function public.guard_profile_update();

create or replace function public.audit_station_registration()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.write_audit_log(
    'station_registration',
    'station',
    new.id,
    jsonb_build_object('station_code', new.station_code)
  );
  return new;
end;
$$;

create trigger stations_audit_registration
after insert on public.stations
for each row execute function public.audit_station_registration();

create or replace function public.audit_ward_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.write_audit_log(
    'administrative_change',
    'ward',
    new.id,
    jsonb_build_object('ward_number', new.ward_number, 'operation', tg_op)
  );
  return new;
end;
$$;

create trigger wards_audit_change
after insert or update on public.wards
for each row execute function public.audit_ward_change();

create or replace function public.audit_threshold_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.write_audit_log(
    'threshold_configuration_change',
    'threshold_config',
    new.id,
    jsonb_build_object(
      'station_id', new.station_id,
      'configuration_version', new.configuration_version,
      'approved_by', new.approved_by
    )
  );
  return new;
end;
$$;

create trigger thresholds_audit_change
after insert on public.threshold_configs
for each row execute function public.audit_threshold_change();

create or replace function public.audit_acknowledgement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.write_audit_log(
    'alert_acknowledgement',
    'alert_acknowledgement',
    new.id,
    jsonb_build_object('alert_id', new.alert_id)
  );
  return new;
end;
$$;

create trigger ack_audit
after insert on public.alert_acknowledgements
for each row execute function public.audit_acknowledgement();

create or replace function public.audit_responder_contact_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.write_audit_log(
    'administrative_change',
    'responder_contact',
    new.responder_id,
    jsonb_build_object('operation', tg_op)
  );
  return new;
end;
$$;

create trigger responder_contacts_audit_change
after insert or update on public.responder_contacts
for each row execute function public.audit_responder_contact_change();

create or replace function public.audit_device_command()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.write_audit_log(
    'device_command_request',
    'device_command',
    new.id,
    jsonb_build_object('station_id', new.station_id, 'command_type', new.command_type)
  );
  return new;
end;
$$;

create trigger device_commands_audit
after insert on public.device_commands
for each row execute function public.audit_device_command();

create or replace function public.audit_responder_assignment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.write_audit_log(
    'administrative_change',
    'responder_assignment',
    new.id,
    jsonb_build_object('responder_id', new.responder_id, 'ward_id', new.ward_id)
  );
  return new;
end;
$$;

create trigger assignments_audit
after insert or update on public.responder_assignments
for each row execute function public.audit_responder_assignment();

create or replace function public.audit_device_credential_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.write_audit_log(
    'administrative_change',
    'device_credential',
    new.id,
    jsonb_build_object(
      'station_id', new.station_id,
      'operation', tg_op,
      'revoked', new.revoked_at is not null
    )
  );
  return new;
end;
$$;

create trigger credentials_audit_change
after insert or update on public.device_credentials
for each row execute function public.audit_device_credential_change();

create or replace function public.guard_responder_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() is distinct from 'service_role'
    and not public.is_administrator()
    and (
      new.profile_id is distinct from old.profile_id
      or new.ward_id is distinct from old.ward_id
      or new.created_at is distinct from old.created_at
    )
  then
    raise exception 'responders may only update their availability';
  end if;
  return new;
end;
$$;

create trigger responders_guard_update
before update on public.responders
for each row execute function public.guard_responder_update();

create or replace function public.guard_station_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() is distinct from 'service_role'
    and public.current_app_role() = 'technical_operator'
    and (
      new.id is distinct from old.id
      or new.station_code is distinct from old.station_code
      or new.name is distinct from old.name
      or new.ward_id is distinct from old.ward_id
      or new.latitude is distinct from old.latitude
      or new.longitude is distinct from old.longitude
      or new.installed_at is distinct from old.installed_at
      or new.created_at is distinct from old.created_at
    )
  then
    raise exception 'technical operators cannot change station registration fields';
  end if;
  return new;
end;
$$;

create trigger stations_guard_update
before update on public.stations
for each row execute function public.guard_station_update();

create or replace function public.guard_assignment_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() is distinct from 'service_role'
    and not public.is_administrator()
    and (
      new.id is distinct from old.id
      or new.responder_id is distinct from old.responder_id
      or new.alert_id is distinct from old.alert_id
      or new.ward_id is distinct from old.ward_id
      or new.assigned_by is distinct from old.assigned_by
      or new.assigned_at is distinct from old.assigned_at
    )
  then
    raise exception 'ward operators may only update assignment status';
  end if;
  return new;
end;
$$;

create trigger assignments_guard_update
before update on public.responder_assignments
for each row execute function public.guard_assignment_update();

create or replace function public.guard_device_command_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() is distinct from 'service_role'
    and not public.is_administrator()
    and (
      new.id is distinct from old.id
      or new.station_id is distinct from old.station_id
      or new.command_type is distinct from old.command_type
      or new.payload is distinct from old.payload
      or new.requested_by is distinct from old.requested_by
      or new.created_at is distinct from old.created_at
    )
  then
    raise exception 'technical operators may only update command status';
  end if;
  return new;
end;
$$;

create trigger commands_guard_update
before update on public.device_commands
for each row execute function public.guard_device_command_update();

create or replace function public.guard_device_credential_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() is distinct from 'service_role'
    and not public.is_administrator()
    and (
      new.id is distinct from old.id
      or new.station_id is distinct from old.station_id
      or new.credential_fingerprint is distinct from old.credential_fingerprint
      or new.issued_at is distinct from old.issued_at
      or new.created_by is distinct from old.created_by
    )
  then
    raise exception 'technical operators may only revoke device credentials';
  end if;
  return new;
end;
$$;

create trigger credentials_guard_update
before update on public.device_credentials
for each row execute function public.guard_device_credential_update();
