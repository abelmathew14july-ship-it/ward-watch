create extension if not exists pgcrypto;

create type public.app_role as enum (
  'super_administrator',
  'disaster_management_administrator',
  'ward_operator',
  'responder',
  'technical_operator',
  'read_only_viewer'
);

create table public.profiles (
  id uuid primary key,
  full_name text not null,
  email text not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wards (
  id uuid primary key default gen_random_uuid(),
  ward_number text not null,
  name text not null,
  district text not null,
  local_body text not null,
  boundary jsonb,
  created_at timestamptz not null default now(),
  unique (ward_number, district, local_body)
);

create table public.profile_wards (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  ward_id uuid not null references public.wards(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, ward_id)
);

create table public.stations (
  id uuid primary key default gen_random_uuid(),
  station_code text not null unique,
  name text not null,
  ward_id uuid not null references public.wards(id),
  latitude double precision,
  longitude double precision,
  status text not null default 'unregistered',
  firmware_version text,
  installed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stations_status_check check (status in ('unregistered', 'active', 'maintenance', 'offline'))
);

create table public.sensor_readings (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id),
  rainfall_mm numeric,
  rainfall_intensity numeric,
  soil_moisture numeric,
  water_level numeric,
  ground_displacement numeric,
  device_timestamp timestamptz not null,
  received_at timestamptz not null default now(),
  sequence_number bigint,
  event_identifier text not null,
  data_quality text not null,
  created_at timestamptz not null default now(),
  unique (event_identifier),
  unique (station_id, sequence_number),
  constraint sensor_readings_quality_check check (data_quality in ('good', 'degraded', 'invalid'))
);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id),
  ward_id uuid not null references public.wards(id),
  alert_type text not null,
  severity text not null,
  message text not null,
  event_timestamp timestamptz not null,
  received_at timestamptz not null default now(),
  source text not null default 'device_generated',
  created_by uuid references public.profiles(id),
  status text not null default 'active',
  created_at timestamptz not null default now(),
  constraint alerts_status_check check (status in ('active', 'acknowledged', 'closed')),
  constraint alerts_severity_check check (severity in ('test', 'advisory', 'warning', 'critical')),
  constraint alerts_source_check check (
    (source = 'device_generated' and created_by is null)
    or (source = 'human_authorized' and created_by is not null)
  )
);

create table public.alert_acknowledgements (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid not null references public.alerts(id),
  user_id uuid not null references public.profiles(id),
  acknowledgement text not null,
  acknowledged_at timestamptz not null default now(),
  unique (alert_id, user_id)
);

create table public.responders (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id),
  ward_id uuid not null references public.wards(id),
  availability text not null default 'unavailable',
  created_at timestamptz not null default now(),
  constraint responders_availability_check check (availability in ('available', 'on_call', 'unavailable'))
);

create table public.responder_contacts (
  responder_id uuid primary key references public.responders(id) on delete cascade,
  contact_phone text,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.responder_assignments (
  id uuid primary key default gen_random_uuid(),
  responder_id uuid not null references public.responders(id) on delete cascade,
  alert_id uuid references public.alerts(id),
  ward_id uuid not null references public.wards(id),
  assigned_by uuid references public.profiles(id),
  status text not null default 'assigned',
  assigned_at timestamptz not null default now(),
  constraint responder_assignments_status_check check (status in ('assigned', 'accepted', 'completed', 'cancelled'))
);

create table public.station_health (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id),
  battery_voltage numeric,
  signal_strength numeric,
  last_seen timestamptz,
  sensor_health jsonb not null default '{}'::jsonb,
  reported_at timestamptz not null default now()
);

create table public.threshold_configs (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id),
  configuration_version integer not null,
  configuration jsonb not null,
  created_by uuid not null references public.profiles(id),
  approved_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (station_id, configuration_version),
  constraint threshold_configs_version_check check (configuration_version > 0)
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id),
  action text not null,
  resource_type text not null,
  resource_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.device_commands (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id),
  command_type text not null,
  payload jsonb not null default '{}'::jsonb,
  requested_by uuid not null references public.profiles(id),
  status text not null default 'requested',
  created_at timestamptz not null default now(),
  constraint device_commands_status_check check (status in ('requested', 'queued', 'sent', 'failed', 'cancelled'))
);

create table public.device_credentials (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null unique references public.stations(id),
  credential_fingerprint text not null unique,
  issued_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_by uuid references public.profiles(id)
);

create table public.device_message_ids (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations(id),
  message_id text not null,
  message_type text not null,
  received_at timestamptz not null default now(),
  unique (station_id, message_id)
);

create index sensor_readings_station_device_timestamp_idx
  on public.sensor_readings (station_id, device_timestamp desc);
create index sensor_readings_received_at_idx
  on public.sensor_readings (received_at desc);
create index alerts_ward_event_timestamp_idx
  on public.alerts (ward_id, event_timestamp desc);
create index station_health_station_reported_at_idx
  on public.station_health (station_id, reported_at desc);
create index audit_logs_created_at_idx
  on public.audit_logs (created_at desc);
create index device_commands_station_created_at_idx
  on public.device_commands (station_id, created_at desc);
create index responder_assignments_responder_idx
  on public.responder_assignments (responder_id, status);
