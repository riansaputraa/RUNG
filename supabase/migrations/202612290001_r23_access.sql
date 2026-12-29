begin;

-- A signed token can outlive its session. Check the session belonging to this
-- caller, including its original creation time, even after a token refresh.
create function rung_private.session_status() returns text
language sql stable security definer set search_path='' as $$
  select coalesce((
    select case when s.created_at >= now() - interval '15 minutes'
      then 'recent' else 'active' end
    from auth.sessions s
    where s.user_id = (select auth.uid())
      and s.id = (nullif(current_setting('request.jwt.claims', true),'')::jsonb
        ->> 'session_id')::uuid
      and (s.not_after is null or s.not_after > now())
  ), 'inactive')
$$;
revoke all on function rung_private.session_status() from public, anon;
grant execute on function rung_private.session_status() to authenticated;

-- SQL-standard function bodies resolve the private names at creation time.
-- The caller needs EXECUTE, never USAGE on the private schema or table grants.
create function public.rung_session_status() returns text
language sql stable security invoker set search_path=''
return rung_private.session_status();
revoke all on function public.rung_session_status() from public, anon;
grant execute on function public.rung_session_status() to authenticated;

create policy rung_active_session on public.rung_progress as restrictive
  for all to authenticated
  using ((select public.rung_session_status()) <> 'inactive')
  with check ((select public.rung_session_status()) <> 'inactive');

-- Keep the audited R14 implementations and grants, outside the exposed schema.
alter function public.rung_can_edit() set schema rung_private;
alter function public.rung_catalog() set schema rung_private;
alter function public.rung_editor_list() set schema rung_private;
alter function public.rung_content_save(jsonb,text,integer,text) set schema rung_private;

create function public.rung_can_edit() returns boolean
language sql stable security invoker set search_path=''
return public.rung_session_status() <> 'inactive' and rung_private.rung_can_edit();

create function public.rung_catalog() returns jsonb
language sql stable security invoker set search_path=''
return case when public.rung_session_status() <> 'inactive'
  then rung_private.rung_catalog() else '[]'::jsonb end;

-- The private implementations require public.rung_can_edit() before any read or write.
create function public.rung_editor_list() returns jsonb
language sql stable security invoker set search_path=''
return rung_private.rung_editor_list();

create function public.rung_content_save(p_document jsonb,p_notes text,p_expected integer,p_action text)
returns integer language sql security invoker set search_path=''
return rung_private.rung_content_save(p_document,p_notes,p_expected,p_action);

revoke all on function public.rung_can_edit(),public.rung_catalog(),public.rung_editor_list(),
  public.rung_content_save(jsonb,text,integer,text) from public, anon;
grant execute on function public.rung_can_edit(),public.rung_catalog(),public.rung_editor_list(),
  public.rung_content_save(jsonb,text,integer,text) to authenticated;
notify pgrst, 'reload schema';
commit;
