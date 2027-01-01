create table public.rung_reports (
  id uuid primary key,
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('page','question','audio','dictionary-sense')),
  content_id text not null check (char_length(content_id) between 1 and 700),
  version text not null check (char_length(version) between 1 and 100),
  context jsonb not null default '{}' check (jsonb_typeof(context)='object' and char_length(context::text)<=3000),
  note text not null check (char_length(trim(note)) between 1 and 700),
  status text not null default 'received' check (status in ('received','reviewing','details','resolved')),
  group_code text not null default '' check (char_length(group_code)<=80),
  editor_note text not null default '' check (char_length(editor_note)<=700),
  created_at timestamptz not null default now()
);
create index rung_reports_owner_date on public.rung_reports(owner,created_at desc);

alter table public.rung_reports enable row level security;
revoke all on public.rung_reports from public, anon, authenticated;
grant select on public.rung_reports to authenticated;
grant insert (id,kind,content_id,version,context,note) on public.rung_reports to authenticated;
grant update (status,group_code,editor_note) on public.rung_reports to authenticated;
create policy "Read own reports or moderate" on public.rung_reports for select to authenticated
using (owner=(select auth.uid()) or (select public.rung_can_edit()));
create policy "Create own reports" on public.rung_reports for insert to authenticated
with check (owner=(select auth.uid()) and status='received' and editor_note='' and group_code='');
create policy "Moderate reports" on public.rung_reports for update to authenticated
using ((select public.rung_can_edit())) with check ((select public.rung_can_edit()));
