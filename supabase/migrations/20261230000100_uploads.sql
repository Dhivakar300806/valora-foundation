-- Delegate documents and presiding officer receipts (metadata lives in app_state).
create table valora_private.uploads (
  environment text not null check (environment in ('test', 'live')),
  id text not null,
  bytes bytea not null check (octet_length(bytes) <= 4194304),
  created_at timestamptz not null default now(),
  primary key (environment, id)
);
alter table valora_private.uploads enable row level security;
revoke all on valora_private.uploads from public;
-- No anon/authenticated policies: only the trusted server connection has access.
