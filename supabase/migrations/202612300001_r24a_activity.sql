begin;

-- Private, receive-only. Keep the progress table out of the replication publication.
create policy rung_receive_activity on realtime.messages for select to authenticated
using (
  extension = 'broadcast'
  and topic = (select realtime.topic())
  and (select realtime.topic()) = 'streak:' || (select auth.uid())::text
  and (select public.rung_session_status()) <> 'inactive'
);

create function rung_private.notify_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  previous jsonb := case when tg_op = 'UPDATE' then old.payload else '{}'::jsonb end;
  completed jsonb := coalesce(new.payload #> '{learn,practiceDays}', '{}'::jsonb);
  prior jsonb := coalesce(previous #> '{learn,practiceDays}', '{}'::jsonb);
begin
  -- Only a write made by this signed-in learner can signal their channel.
  if auth.uid() is distinct from new.user_id then return new; end if;
  -- Draft answers, preferences, notes and logins don't invalidate a calendar.
  if coalesce(new.payload #> '{study,days}', '{}'::jsonb)
       is distinct from coalesce(previous #> '{study,days}', '{}'::jsonb)
    or coalesce(new.payload #> '{learn,activeDays}', '{}'::jsonb)
       is distinct from coalesce(previous #> '{learn,activeDays}', '{}'::jsonb)
    or (completed is distinct from prior and exists (
      select 1 from jsonb_each(completed) as day
      where day.value = 'true'::jsonb and (prior -> day.key) is distinct from day.value
    ))
  then
    perform realtime.send(jsonb_build_object('revision',new.revision),
      'activity','streak:' || new.user_id::text,true);
  end if;
  return new;
exception when others then
  -- A notification outage must not roll back a learner's work.
  raise warning 'RUNG activity notification unavailable (%)',sqlstate;
  return new;
end
$$;
revoke all on function rung_private.notify_activity() from public, anon, authenticated;
create trigger rung_notify_activity after insert or update of payload on public.rung_progress
for each row execute function rung_private.notify_activity();

commit;
