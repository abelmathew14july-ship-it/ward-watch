alter table public.threshold_configs
  add column approval_status text not null default 'pending',
  add column approved_at timestamptz;

drop trigger threshold_configs_require_approval on public.threshold_configs;

update public.threshold_configs
set approval_status = 'approved',
    approved_at = coalesce(approved_at, created_at)
where approved_by is not null;

alter table public.threshold_configs
  add constraint threshold_configs_approval_state_check
  check (
    (approval_status = 'pending' and approved_by is null and approved_at is null)
    or (approval_status = 'approved' and approved_by is not null and approved_at is not null)
  );

create or replace function public.enforce_threshold_approval_workflow()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.approval_status <> 'pending'
      or new.approved_by is not null
      or new.approved_at is not null
    then
      raise exception 'threshold configurations must be created pending approval';
    end if;
    return new;
  end if;

  if old.approval_status <> 'pending' then
    raise exception 'approved threshold configurations are immutable';
  end if;

  if new.station_id is distinct from old.station_id
    or new.configuration_version is distinct from old.configuration_version
    or new.configuration is distinct from old.configuration
    or new.created_by is distinct from old.created_by
    or new.created_at is distinct from old.created_at
  then
    raise exception 'pending threshold configuration content is immutable';
  end if;

  if new.approval_status <> 'approved'
    or new.approved_by is distinct from auth.uid()
    or new.approved_by = new.created_by
  then
    raise exception 'threshold approval must be performed by a different user';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role in (
        'super_administrator',
        'disaster_management_administrator'
      )
  ) then
    raise exception 'threshold approver must be an administrator';
  end if;

  new.approved_at := now();
  return new;
end;
$$;

create trigger threshold_configs_approval_workflow
before insert or update on public.threshold_configs
for each row execute function public.enforce_threshold_approval_workflow();

drop policy threshold_update on public.threshold_configs;

create policy threshold_approval_update on public.threshold_configs for update to authenticated
  using (
    approval_status = 'pending'
    and public.is_administrator()
  )
  with check (
    approval_status = 'approved'
    and approved_by = auth.uid()
    and created_by <> auth.uid()
    and public.is_administrator()
  );

grant update on public.threshold_configs to authenticated;

drop policy ack_insert on public.alert_acknowledgements;

revoke delete on public.alerts from authenticated;

create policy ack_insert on public.alert_acknowledgements for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.alerts a
      where a.id = alert_id
        and (
          public.is_administrator()
          or (
            public.current_app_role() = 'ward_operator'
            and public.can_access_ward(a.ward_id)
          )
          or public.is_assigned_responder(a.ward_id)
        )
    )
  );

drop trigger thresholds_audit_change on public.threshold_configs;

create trigger thresholds_audit_change
after insert or update on public.threshold_configs
for each row execute function public.audit_threshold_change();

alter table public.responders
  add constraint responders_id_ward_id_key unique (id, ward_id);

alter table public.responder_assignments
  drop constraint responder_assignments_responder_id_fkey,
  add constraint responder_assignments_responder_ward_fkey
    foreign key (responder_id, ward_id)
    references public.responders (id, ward_id)
    on delete cascade;

create or replace function public.prevent_device_credential_reactivation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.revoked_at is not null and new.revoked_at is null then
    raise exception 'revoked device credentials cannot be re-enabled';
  end if;
  return new;
end;
$$;

create trigger device_credentials_prevent_reactivation
before update on public.device_credentials
for each row execute function public.prevent_device_credential_reactivation();
