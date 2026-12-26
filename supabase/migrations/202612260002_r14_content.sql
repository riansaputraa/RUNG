begin;

-- Only a database operator can add editors. No role is assigned from a profile.
create schema rung_private;
revoke all on schema rung_private from public, anon, authenticated;
create table rung_private.editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table rung_private.packs (
  id text primary key,
  revision integer not null default 0,
  published integer,
  status text not null default 'draft' check (status in ('draft','published','archived'))
);
create table rung_private.versions (
  pack text references rung_private.packs(id),
  revision integer not null,
  document jsonb not null,
  notes text not null,
  editor uuid references auth.users(id) on delete set null,
  saved_at timestamptz not null default now(),
  primary key (pack,revision)
);
alter table rung_private.packs add foreign key (id,published) references rung_private.versions(pack,revision);
create table rung_private.question_ids (
  id text primary key,
  pack text not null references rung_private.packs(id)
);
revoke all on all tables in schema rung_private from public, anon, authenticated;

create function public.rung_can_edit() returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select from rung_private.editors where user_id=auth.uid())
$$;

-- Learners receive only the published revision, never review notes or drafts.
create function public.rung_catalog() returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('revision',v.revision,'document',v.document)
    order by v.saved_at desc),'[]'::jsonb)
  from rung_private.packs p join rung_private.versions v on (p.id,p.published)=(v.pack,v.revision)
  where auth.uid() is not null
$$;

create function public.rung_editor_list() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not public.rung_can_edit() then raise insufficient_privilege using message='EDITOR_ONLY'; end if;
  return jsonb_build_object(
    'items',coalesce((select jsonb_agg(jsonb_build_object(
      'revision',p.revision,'published',p.published,'status',p.status,
      'document',v.document,'notes',v.notes) order by v.saved_at desc)
      from rung_private.packs p join rung_private.versions v on (p.id,p.revision)=(v.pack,v.revision)),'[]'::jsonb),
    'reserved',coalesce((select jsonb_object_agg(id,pack) from rung_private.question_ids),'{}'::jsonb)
  );
end $$;

create function public.rung_content_save(p_document jsonb,p_notes text,p_expected integer,p_action text)
returns integer language plpgsql security definer set search_path='' as $$
declare
  slug text:=p_document->>'id';
  pattern constant text:='^[a-z][a-z0-9-]{1,47}$';
  n integer;
  r record;
  q jsonb;
  choices jsonb;
  seen text[]:='{}';
  field text;
begin
  if not public.rung_can_edit() then raise insufficient_privilege using message='EDITOR_ONLY'; end if;
  if p_expected is null or p_expected<0 or p_action is null or p_action not in ('draft','published','archived')
    or coalesce(slug,'') !~ pattern or jsonb_typeof(p_document)<>'object' then
    raise exception 'INVALID_PACK';
  end if;
  if p_expected=0 and p_action<>'archived' then
    insert into rung_private.packs(id) values(slug) on conflict do nothing;
  end if;
  select revision into n from rung_private.packs where id=slug for update;
  if n is distinct from p_expected then raise exception 'STALE_REVISION'; end if;

  if p_action='archived' then
    -- Archive the saved copy, never the caller's unsaved edits.
    select document,notes into strict p_document,p_notes from rung_private.versions where pack=slug and revision=n;
  else
    if p_notes is null or (p_action='published' and p_notes !~ '[^[:space:]]') then
      raise exception 'REVIEW_REQUIRED';
    end if;
    if (p_document-array['id','title','material','track','lesson','level','source','audio','transcript','questions'])<>'{}'
      or coalesce(p_document->>'track','') not in ('general','itp','ibt','ielts')
      or coalesce(p_document->>'lesson','') not in ('parts','phrase','present','ongoing','past','future','passive',
        'daily-words','learning','context','affixes','idioms','toefl-detail','toefl-purpose','sequence',
        'truth','headings','opinions','charts')
      or coalesce(p_document->>'level','') !~ '^[1-5]$' or jsonb_typeof(p_document->'level')<>'number'
      or jsonb_typeof(p_document->'questions') is distinct from 'array' then raise exception 'INVALID_PACK'; end if;
    foreach field in array array['id','title','material','track','lesson','source','audio','transcript'] loop
      if jsonb_typeof(p_document->field) is distinct from 'string' then raise exception 'INVALID_PACK'; end if;
    end loop;
    if p_document->>'title' !~ '[^[:space:]]' or p_document->>'source' !~ '[^[:space:]]'
      or (jsonb_array_length(p_document->'questions')=0 and p_document->>'material' !~ '[^[:space:]]')
      then raise exception 'INVALID_PACK'; end if;
    if p_document->>'audio'<>'' and (p_document->>'audio' !~ '^(https://[^[:space:]]+|[.]/assets/[A-Za-z0-9_-]+[.]mp3)$'
      or p_document->>'transcript' !~ '[^[:space:]]') then raise exception 'INVALID_AUDIO'; end if;

    for r in select * from jsonb_array_elements(p_document->'questions') with ordinality loop
      q:=r.value;
      choices:=q->'options';
      if jsonb_typeof(q) is distinct from 'object' or coalesce(q->>'id','') !~ pattern
        or jsonb_typeof(choices) is distinct from 'array'
        or jsonb_typeof(q->'answer') is distinct from 'number' then raise exception 'INVALID_ROW %',r.ordinality; end if;
      foreach field in array array['id','prompt','context','why'] loop
        if jsonb_typeof(q->field) is distinct from 'string' then raise exception 'INVALID_ROW %',r.ordinality; end if;
      end loop;
      if (q-array['id','prompt','context','why','options','answer'])<>'{}'
        or q->>'prompt' !~ '[^[:space:]]' or q->>'why' !~ '[^[:space:]]'
        or jsonb_array_length(choices) not between 2 and 4
        or exists(select from jsonb_array_elements(choices) c where jsonb_typeof(c)<>'string')
        or exists(select from jsonb_array_elements_text(choices) c where c !~ '[^[:space:]]')
        or (select count(distinct lower(btrim(c))) from jsonb_array_elements_text(choices) c)<>jsonb_array_length(choices)
        or q->>'answer' !~ '^[0-3]$' or choices->((q->>'answer')::integer) is null
        then raise exception 'INVALID_ROW %',r.ordinality; end if;
      if q->>'id'=any(seen) then raise exception 'DUPLICATE_ROW %',r.ordinality; end if;
      seen:=array_append(seen,q->>'id');
      insert into rung_private.question_ids(id,pack) values(q->>'id',slug) on conflict do nothing;
      if not exists(select from rung_private.question_ids where id=q->>'id' and pack=slug) then
        raise exception 'DUPLICATE_ROW %',r.ordinality;
      end if;
    end loop;
  end if;

  n:=n+1;
  insert into rung_private.versions(pack,revision,document,notes,editor) values(slug,n,p_document,p_notes,auth.uid());
  update rung_private.packs set revision=n,status=p_action,
    published=case p_action when 'published' then n when 'archived' then null else published end where id=slug;
  return n;
end $$;

revoke all on function public.rung_can_edit(),public.rung_catalog(),public.rung_editor_list(),
  public.rung_content_save(jsonb,text,integer,text) from public, anon;
grant execute on function public.rung_can_edit(),public.rung_catalog(),public.rung_editor_list(),
  public.rung_content_save(jsonb,text,integer,text) to authenticated;
commit;
