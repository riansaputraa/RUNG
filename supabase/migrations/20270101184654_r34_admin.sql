begin;

create schema rung_admin;
revoke all on schema rung_admin from public, anon, authenticated;
grant usage on schema rung_admin to authenticated;

create table rung_admin.presence (
  owner uuid primary key references auth.users(id) on delete cascade,
  seen timestamptz not null
);
create table rung_admin.active_days (
  owner uuid references auth.users(id) on delete cascade,
  day date not null,
  primary key (owner, day)
);
create index on rung_admin.active_days(day);
create table rung_admin.events (
  owner uuid references auth.users(id) on delete cascade,
  kind text not null check (kind in ('lesson','attempt','miss')),
  event_key text not null,
  content text not null,
  topic text not null,
  track text not null,
  wrong boolean not null,
  recorded timestamptz not null default statement_timestamp(),
  primary key (owner, kind, event_key, content)
);
create index on rung_admin.events(recorded);

create table rung_admin.reviews (
  id uuid primary key default gen_random_uuid(),
  report uuid references public.rung_reports(id) on delete set null unique,
  kind text not null check (kind in ('dictionary','question','audio','page')),
  content text not null check (length(content) between 1 and 700),
  source text not null check (length(source) between 1 and 260),
  base_version text not null check (length(base_version) between 1 and 100),
  owner uuid references auth.users(id) on delete set null,
  status text not null check (status in ('reviewing','resolved')),
  reason text not null check (length(reason) between 1 and 700),
  pack text,
  revision integer,
  updated timestamptz not null default statement_timestamp(),
  foreign key (pack, revision) references rung_private.versions(pack,revision)
);
create table rung_admin.dictionary_versions (
  sense text not null check (length(sense) between 1 and 700),
  revision integer not null,
  replacement text not null check (length(replacement) between 1 and 260),
  reason text not null check (length(reason) between 1 and 700),
  review uuid references rung_admin.reviews(id),
  editor uuid references auth.users(id) on delete set null,
  published timestamptz not null default statement_timestamp(),
  primary key (sense,revision)
);
alter table rung_admin.presence enable row level security;
alter table rung_admin.active_days enable row level security;
alter table rung_admin.events enable row level security;
alter table rung_admin.reviews enable row level security;
alter table rung_admin.dictionary_versions enable row level security;
revoke all on all tables in schema rung_admin from public, anon, authenticated;

create function rung_admin.observe(p_events jsonb, p_presence boolean) returns void
language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  utc_day date:=(statement_timestamp() at time zone 'UTC')::date;
begin
  if actor is null or not exists(select 1 from auth.users where id=actor) then
    raise insufficient_privilege;
  end if;
  if jsonb_typeof(p_events) is distinct from 'array' or jsonb_array_length(p_events)>160 then
    raise data_exception using message='INVALID_EVENTS';
  end if;
  if p_presence then
    insert into rung_admin.presence values (actor,statement_timestamp())
    on conflict (owner) do update set seen=excluded.seen
      where rung_admin.presence.seen<excluded.seen-interval '30 seconds';
  end if;
  if p_presence or jsonb_array_length(p_events)>0 then
    insert into rung_admin.active_days values (actor,utc_day) on conflict do nothing;
  end if;

  insert into rung_admin.events(owner,kind,event_key,content,topic,track,wrong)
  select actor,e.kind,e.event_key,e.content,e.topic,e.track,e.wrong
  from jsonb_to_recordset(p_events) as e(kind text,event_key text,content text,topic text,track text,wrong boolean)
  where e.event_key ~ '^[0-9a-f-]{8,50}$'
    and e.kind in ('lesson','attempt','miss')
    and e.topic ~ '^([a-z][a-z0-9-]{0,79})?$'
    and e.track in ('general','itp','ibt','ielts')
    and e.wrong is not null
    and (e.kind<>'miss' and e.content ~ '^[A-Za-z0-9:_./-]{1,150}$'
      or e.kind='miss' and e.content in ('word','phrase') and e.topic='' and e.track='general')
  on conflict do nothing;
end $$;

create function rung_admin.dashboard(p_days integer,p_topic text,p_track text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare
  now_utc date:=(statement_timestamp() at time zone 'UTC')::date;
begin
  if not public.rung_can_edit() then raise insufficient_privilege using message='EDITOR_ONLY'; end if;
  if p_days is null or p_days not in (7,30,90) or p_topic is null or p_track is null then
    raise data_exception using message='INVALID_FILTER';
  end if;
  return (
    with filtered as (
      select kind,content,topic,track,wrong from rung_admin.events
      where recorded >= ((now_utc-(p_days-1))::timestamp at time zone 'UTC')
        and (p_topic='' or topic=p_topic) and (p_track='' or track=p_track)
    ), counts as (
      select content,topic,track,count(*) as total,count(*) filter(where wrong) as wrong
      from filtered where kind='attempt' group by content,topic,track
    )
    select jsonb_build_object(
      'total',(select count(*) from auth.users),
      'online',(select count(*) from rung_admin.presence where seen >= statement_timestamp()-interval '2 minutes'),
      'dau',(select count(*) from rung_admin.active_days where day=now_utc),
      'wau',(select count(distinct owner) from rung_admin.active_days where day>=now_utc-6),
      'mau',(select count(distinct owner) from rung_admin.active_days where day>=now_utc-29),
      'lessons',coalesce((select jsonb_agg(to_jsonb(x)) from
        (select content,topic,track,count(*) as total from filtered where kind='lesson'
          group by content,topic,track order by total desc,content,track limit 12) x),'[]'::jsonb),
      'popular',coalesce((select jsonb_agg(to_jsonb(x)) from
        (select * from counts order by total desc,content,topic,track limit 12) x),'[]'::jsonb),
      'wrong',coalesce((select jsonb_agg(to_jsonb(x)) from
        (select * from counts where wrong>0 order by wrong desc,total desc,content,topic,track limit 12) x),'[]'::jsonb),
      'misses',coalesce((select jsonb_object_agg(content,total) from
        (select content,count(*) total from filtered where kind='miss' group by content) x),'{}'::jsonb)
    )
  );
end $$;

create function rung_admin.review_list() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not public.rung_can_edit() then raise insufficient_privilege using message='EDITOR_ONLY'; end if;
  return coalesce((select jsonb_agg(to_jsonb(r) order by r.updated desc) from
    (select * from rung_admin.reviews order by updated desc limit 100) r),'[]'::jsonb);
end $$;

create function rung_admin.save_review(p_id uuid,p_report uuid,p_kind text,p_content text,
  p_source text,p_version text,p_status text,p_reason text,p_pack text,p_revision integer) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  linked record;
  result uuid;
begin
  if not public.rung_can_edit() then raise insufficient_privilege using message='EDITOR_ONLY'; end if;
  if p_report is not null then
    select kind,content_id,version into strict linked from public.rung_reports where id=p_report;
    p_kind:=case linked.kind when 'dictionary-sense' then 'dictionary' else linked.kind end;
    p_content:=linked.content_id;
    p_version:=linked.version;
  end if;
  if (p_pack is null)<>(p_revision is null) or
    (p_pack is not null and not exists(select 1 from rung_private.packs where id=p_pack and published=p_revision)) then
    raise data_exception using message='PUBLISHED_REVISION_REQUIRED';
  end if;
  if p_id is null then
    insert into rung_admin.reviews(report,kind,content,source,base_version,owner,status,reason,pack,revision)
      values (p_report,p_kind,trim(p_content),trim(p_source),trim(p_version),actor,p_status,trim(p_reason),p_pack,p_revision)
      returning id into result;
  else
    update rung_admin.reviews set owner=actor,status=p_status,reason=trim(p_reason),source=trim(p_source),
      pack=p_pack,revision=p_revision,updated=statement_timestamp()
      where id=p_id returning id into strict result;
  end if;
  return result;
end $$;

create function public.rung_observe(p_events jsonb,p_presence boolean) returns void
language sql security invoker set search_path='' as $$
  select rung_admin.observe(p_events,p_presence)
$$;

create function rung_admin.lexicon() returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) from (
    select distinct on(sense) sense,revision,replacement from rung_admin.dictionary_versions
    where auth.uid() is not null order by sense,revision desc
  ) r
$$;
create function rung_admin.publish_sense(p_review uuid,p_replacement text,p_expected integer) returns integer
language plpgsql security definer set search_path='' as $$
declare
  entry rung_admin.reviews%rowtype;
  fields jsonb;
  latest integer;
begin
  if not public.rung_can_edit() then raise insufficient_privilege using message='EDITOR_ONLY'; end if;
  select * into strict entry from rung_admin.reviews where id=p_review and kind='dictionary' for update;
  fields:=entry.content::jsonb;
  if jsonb_typeof(fields) is distinct from 'array' or jsonb_array_length(fields)<>5
    or coalesce(length(trim(fields->>1)),0)=0 or coalesce(length(trim(fields->>2)),0)=0
    or coalesce(length(trim(fields->>4)),0)=0 then
    raise data_exception using message='INVALID_SENSE';
  end if;
  perform pg_advisory_xact_lock(pg_catalog.hashtextextended(entry.content,0));
  select coalesce(max(revision),0) into latest from rung_admin.dictionary_versions where sense=entry.content;
  if latest is distinct from p_expected then raise serialization_failure using message='STALE_REVISION'; end if;
  insert into rung_admin.dictionary_versions(sense,revision,replacement,reason,review,editor)
    values(entry.content,latest+1,trim(p_replacement),entry.reason,entry.id,auth.uid());
  update rung_admin.reviews set status='resolved',owner=auth.uid(),updated=statement_timestamp() where id=entry.id;
  update public.rung_reports set status='resolved',
    editor_note='Padanan Kamus sudah diperbarui. Buka kembali pencarian untuk melihat versi terbaru.'
    where id=entry.report;
  return latest+1;
end $$;
create function public.rung_lexicon_corrections() returns jsonb
language sql stable security invoker set search_path='' as $$
  select rung_admin.lexicon()
$$;
create function public.rung_admin_publish_sense(p_review uuid,p_replacement text,p_expected integer) returns integer
language sql security invoker set search_path='' as $$
  select rung_admin.publish_sense(p_review,p_replacement,p_expected)
$$;
create function public.rung_admin_dashboard(p_days integer,p_topic text,p_track text) returns jsonb
language sql stable security invoker set search_path='' as $$
  select rung_admin.dashboard(p_days,p_topic,p_track)
$$;
create function public.rung_admin_reviews() returns jsonb
language sql stable security invoker set search_path='' as $$
  select rung_admin.review_list()
$$;
create function public.rung_admin_save_review(p_id uuid,p_report uuid,p_kind text,p_content text,
  p_source text,p_version text,p_status text,p_reason text,p_pack text,p_revision integer) returns uuid
language sql security invoker set search_path='' as $$
  select rung_admin.save_review(p_id,p_report,p_kind,p_content,p_source,p_version,p_status,p_reason,p_pack,p_revision)
$$;

revoke all on all functions in schema rung_admin from public,anon,authenticated;
grant execute on all functions in schema rung_admin to authenticated;
revoke all on function public.rung_observe(jsonb,boolean),public.rung_admin_dashboard(integer,text,text),
  public.rung_admin_reviews(),public.rung_admin_save_review(uuid,uuid,text,text,text,text,text,text,text,integer),
  public.rung_lexicon_corrections(),public.rung_admin_publish_sense(uuid,text,integer)
  from public,anon,authenticated;
grant execute on function public.rung_observe(jsonb,boolean),public.rung_admin_dashboard(integer,text,text),
  public.rung_admin_reviews(),public.rung_admin_save_review(uuid,uuid,text,text,text,text,text,text,text,integer),
  public.rung_lexicon_corrections(),public.rung_admin_publish_sense(uuid,text,integer)
  to authenticated;

commit;
