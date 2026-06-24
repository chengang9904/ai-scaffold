create table app_schema_version_marker (
  id bigserial primary key,
  marker varchar(64) not null unique,
  created_at timestamptz not null default now()
);

insert into app_schema_version_marker (marker)
values ('day_0_initialized');
