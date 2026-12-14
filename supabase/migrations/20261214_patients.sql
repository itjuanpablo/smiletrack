create table if not exists public.patients (
  id bigint generated always as identity primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  record jsonb not null check (jsonb_typeof(record) = 'object' and pg_column_size(record) < 1048576),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists patients_owner_id_idx on public.patients(owner_id);
alter table public.patients enable row level security;
alter table public.patients force row level security;

create policy "owner reads patients" on public.patients for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "owner creates patients" on public.patients for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "owner updates patients" on public.patients for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "owner deletes patients" on public.patients for delete to authenticated
  using ((select auth.uid()) = owner_id);

revoke all on public.patients from anon;
grant select, insert, update, delete on public.patients to authenticated;
grant usage, select on sequence public.patients_id_seq to authenticated;
