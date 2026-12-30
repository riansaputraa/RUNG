-- Loopback-only stand-in for the managed Realtime service. Exercise the real
-- migration, authenticated role and current Supabase Auth sessions in PostgreSQL.
create schema realtime;
create table realtime.messages (
  id bigserial primary key, topic text, event text, payload jsonb,
  private boolean, extension text default 'broadcast'
);
alter table realtime.messages enable row level security;
grant usage on schema realtime to authenticated;
grant select on realtime.messages to authenticated;

create function realtime.topic() returns text language sql stable as $$
  select current_setting('realtime.topic',true)
$$;
create function realtime.send(jsonb,text,text,boolean) returns void language sql as $$
  insert into realtime.messages(payload,event,topic,private) values ($1,$2,$3,$4)
$$;
revoke all on function realtime.send from public;
