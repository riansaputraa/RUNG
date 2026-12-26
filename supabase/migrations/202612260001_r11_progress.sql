begin;
create table public.rung_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision > 0),
  payload jsonb not null check (jsonb_typeof(payload) = 'object')
);
alter table public.rung_progress enable row level security;
revoke all on public.rung_progress from anon, authenticated, public;
grant select on public.rung_progress to authenticated;
grant insert (user_id, payload), update (payload, revision) on public.rung_progress to authenticated;
create policy rung_read_own on public.rung_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy rung_insert_own on public.rung_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy rung_update_own on public.rung_progress for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
commit;
