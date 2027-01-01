create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_administrator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_app_role() in (
    'super_administrator',
    'disaster_management_administrator'
  );
$$;

create or replace function public.can_access_ward(target_ward_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    public.is_administrator()
    or public.current_app_role() = 'read_only_viewer'
    or exists (
      select 1
      from public.profile_wards pw
      where pw.profile_id = auth.uid()
        and pw.ward_id = target_ward_id
    )
    or exists (
      select 1
      from public.responders r
      join public.responder_assignments ra on ra.responder_id = r.id
      where r.profile_id = auth.uid()
        and ra.ward_id = target_ward_id
    );
$$;

create or replace function public.is_assigned_responder(target_ward_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.responders r
    join public.responder_assignments ra on ra.responder_id = r.id
    where r.profile_id = auth.uid()
      and ra.ward_id = target_ward_id
      and ra.status in ('assigned', 'accepted')
  );
$$;

alter table public.profiles enable row level security;
alter table public.wards enable row level security;
alter table public.profile_wards enable row level security;
alter table public.stations enable row level security;
alter table public.sensor_readings enable row level security;
alter table public.alerts enable row level security;
alter table public.alert_acknowledgements enable row level security;
alter table public.responders enable row level security;
alter table public.responder_contacts enable row level security;
alter table public.responder_assignments enable row level security;
alter table public.station_health enable row level security;
alter table public.threshold_configs enable row level security;
alter table public.audit_logs enable row level security;
alter table public.device_commands enable row level security;
alter table public.device_credentials enable row level security;
alter table public.device_message_ids enable row level security;

grant usage on schema public to authenticated;
grant select on all tables in schema public to authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update on public.profile_wards to authenticated;
grant delete on public.profile_wards to authenticated;
grant insert, update on public.wards to authenticated;
grant insert, update on public.stations to authenticated;
grant insert on public.sensor_readings to authenticated;
grant insert, update on public.alerts to authenticated;
grant insert on public.alert_acknowledgements to authenticated;
grant insert, update on public.responders to authenticated;
grant insert, update on public.responder_contacts to authenticated;
grant insert, update on public.responder_assignments to authenticated;
grant insert, update on public.station_health to authenticated;
grant insert on public.threshold_configs to authenticated;
grant insert, update on public.device_commands to authenticated;
grant insert, update on public.device_credentials to authenticated;
grant insert on public.device_message_ids to authenticated;

create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_administrator());
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.is_administrator())
  with check (public.is_administrator());
create policy profiles_update_self_name on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy wards_select on public.wards for select to authenticated
  using (public.can_access_ward(id));
create policy wards_admin_insert on public.wards for insert to authenticated
  with check (public.is_administrator());
create policy wards_admin_update on public.wards for update to authenticated
  using (public.is_administrator())
  with check (public.is_administrator());

create policy profile_wards_select on public.profile_wards for select to authenticated
  using (profile_id = auth.uid() or public.is_administrator());
create policy profile_wards_admin_insert on public.profile_wards for insert to authenticated
  with check (public.is_administrator());
create policy profile_wards_admin_update on public.profile_wards for update to authenticated
  using (public.is_administrator())
  with check (public.is_administrator());
create policy profile_wards_admin_delete on public.profile_wards for delete to authenticated
  using (public.is_administrator());

create policy stations_select on public.stations for select to authenticated
  using (public.can_access_ward(ward_id));
create policy stations_admin_write on public.stations for insert to authenticated
  with check (public.is_administrator());
create policy stations_admin_update on public.stations for update to authenticated
  using (public.is_administrator())
  with check (public.is_administrator());
create policy stations_technical_update on public.stations for update to authenticated
  using (
    public.current_app_role() = 'technical_operator'
    and public.can_access_ward(ward_id)
  )
  with check (
    public.current_app_role() = 'technical_operator'
    and public.can_access_ward(ward_id)
  );

create policy sensor_readings_select on public.sensor_readings for select to authenticated
  using (
    exists (
      select 1 from public.stations s
      where s.id = station_id
        and public.can_access_ward(s.ward_id)
    )
  );
create policy sensor_readings_device_insert on public.sensor_readings for insert to authenticated
  with check (false);

create policy alerts_select on public.alerts for select to authenticated
  using (public.can_access_ward(ward_id));
create policy alerts_admin_insert on public.alerts for insert to authenticated
  with check (
    public.is_administrator()
    and (
      (source = 'human_authorized' and created_by = auth.uid())
      or (source = 'device_generated' and created_by is null)
    )
  );
create policy alerts_admin_update on public.alerts for update to authenticated
  using (public.is_administrator())
  with check (public.is_administrator());
create policy ack_select on public.alert_acknowledgements for select to authenticated
  using (
    exists (
      select 1 from public.alerts a
      where a.id = alert_id and public.can_access_ward(a.ward_id)
    )
  );
create policy ack_insert on public.alert_acknowledgements for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.alerts a
      where a.id = alert_id
        and (
          public.is_administrator()
          or public.current_app_role() = 'ward_operator'
          or public.is_assigned_responder(a.ward_id)
        )
    )
  );

create policy responders_select on public.responders for select to authenticated
  using (
    public.is_administrator()
    or profile_id = auth.uid()
    or public.can_access_ward(ward_id)
  );
create policy responders_admin_insert on public.responders for insert to authenticated
  with check (public.is_administrator());
create policy responders_admin_update on public.responders for update to authenticated
  using (public.is_administrator())
  with check (public.is_administrator());
create policy responders_self_availability on public.responders for update to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

create policy responder_contacts_own on public.responder_contacts for select to authenticated
  using (
    public.is_administrator()
    or exists (
      select 1 from public.responders r
      where r.id = responder_id and r.profile_id = auth.uid()
    )
  );
create policy responder_contacts_admin_write on public.responder_contacts for insert to authenticated
  with check (public.is_administrator());
create policy responder_contacts_admin_update on public.responder_contacts for update to authenticated
  using (public.is_administrator())
  with check (public.is_administrator());

create policy assignments_select on public.responder_assignments for select to authenticated
  using (
    public.is_administrator()
    or public.can_access_ward(ward_id)
  );
create policy assignments_admin_insert on public.responder_assignments for insert to authenticated
  with check (public.is_administrator());
create policy assignments_ward_insert on public.responder_assignments for insert to authenticated
  with check (
    public.current_app_role() = 'ward_operator'
    and assigned_by = auth.uid()
    and public.can_access_ward(ward_id)
  );
create policy assignments_admin_update on public.responder_assignments for update to authenticated
  using (public.is_administrator())
  with check (public.is_administrator());
create policy assignments_ward_update on public.responder_assignments for update to authenticated
  using (
    public.current_app_role() = 'ward_operator'
    and public.can_access_ward(ward_id)
  )
  with check (
    public.current_app_role() = 'ward_operator'
    and public.can_access_ward(ward_id)
  );

create policy station_health_select on public.station_health for select to authenticated
  using (
    exists (
      select 1 from public.stations s
      where s.id = station_id and public.can_access_ward(s.ward_id)
    )
  );
create policy station_health_write on public.station_health for insert to authenticated
  with check (false);

create policy threshold_select on public.threshold_configs for select to authenticated
  using (
    exists (
      select 1 from public.stations s
      where s.id = station_id and public.can_access_ward(s.ward_id)
    )
  );
create policy threshold_insert on public.threshold_configs for insert to authenticated
  with check (public.is_administrator() and created_by = auth.uid());
create policy threshold_update on public.threshold_configs for update to authenticated
  using (false)
  with check (false);

create policy audit_select on public.audit_logs for select to authenticated
  using (public.is_administrator());
create policy audit_insert on public.audit_logs for insert to authenticated
  with check (false);

create policy commands_select on public.device_commands for select to authenticated
  using (
    public.is_administrator()
    or (
      public.current_app_role() = 'technical_operator'
      and exists (
        select 1 from public.stations s
        where s.id = station_id and public.can_access_ward(s.ward_id)
      )
    )
    or (
      public.current_app_role() = 'ward_operator'
      and exists (
        select 1 from public.stations s
        where s.id = station_id and public.can_access_ward(s.ward_id)
      )
    )
  );
create policy commands_insert on public.device_commands for insert to authenticated
  with check (
    requested_by = auth.uid()
    and (
      public.is_administrator()
      or (
        public.current_app_role() = 'technical_operator'
        and exists (
          select 1 from public.stations s
          where s.id = station_id and public.can_access_ward(s.ward_id)
        )
      )
      or (
        public.current_app_role() = 'ward_operator'
        and exists (
          select 1 from public.stations s
          where s.id = station_id and public.can_access_ward(s.ward_id)
        )
      )
    )
  );
create policy commands_update on public.device_commands for update to authenticated
  using (
    public.is_administrator()
    or (
      public.current_app_role() = 'technical_operator'
      and exists (
        select 1 from public.stations s
        where s.id = station_id and public.can_access_ward(s.ward_id)
      )
    )
  )
  with check (
    public.is_administrator()
    or (
      public.current_app_role() = 'technical_operator'
      and exists (
        select 1 from public.stations s
        where s.id = station_id and public.can_access_ward(s.ward_id)
      )
    )
  );

create policy credentials_select on public.device_credentials for select to authenticated
  using (
    public.is_administrator()
  );
create policy credentials_write on public.device_credentials for insert to authenticated
  with check (
    public.is_administrator()
    or (
      public.current_app_role() = 'technical_operator'
      and exists (
        select 1 from public.stations s
        where s.id = station_id and public.can_access_ward(s.ward_id)
      )
    )
  );
create policy credentials_update on public.device_credentials for update to authenticated
  using (
    public.is_administrator()
    or (
      public.current_app_role() = 'technical_operator'
      and exists (
        select 1 from public.stations s
        where s.id = station_id and public.can_access_ward(s.ward_id)
      )
    )
  )
  with check (
    public.is_administrator()
    or (
      public.current_app_role() = 'technical_operator'
      and exists (
        select 1 from public.stations s
        where s.id = station_id and public.can_access_ward(s.ward_id)
      )
    )
  );

create policy message_ids_select on public.device_message_ids for select to authenticated
  using (
    public.is_administrator()
    or (
      public.current_app_role() = 'technical_operator'
      and exists (
        select 1 from public.stations s
        where s.id = station_id and public.can_access_ward(s.ward_id)
      )
    )
  );
create policy message_ids_insert on public.device_message_ids for insert to authenticated
  with check (false);
