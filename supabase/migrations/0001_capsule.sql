-- Capsula timpului. Principiu: publicul poate citi doar mesaje aprobate și nu poate scrie direct în tabel.
create extension if not exists pgcrypto;
create type message_status as enum ('pending', 'approved', 'rejected');
create table messages (
  id uuid primary key default gen_random_uuid(),
  text text not null check (char_length(text) between 10 and 240),
  cat text not null check (cat in ('place','people','nature','work','memory','other')),
  name text not null default '' check (char_length(name) <= 40),
  lang text not null check (lang in ('ro','en','ru')),
  status message_status not null default 'pending',
  at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index messages_public on messages (at) where status = 'approved';
-- Amprentă zilnică, fără adresă IP salvată: hash(IP + sare + zi). Se șterge după 48 de ore.
create table submit_log (key text not null, at timestamptz not null default now());
create index submit_log_key on submit_log (key, at);

alter table messages enable row level security;
alter table submit_log enable row level security;
revoke all on messages, submit_log from anon, authenticated;
-- Vedere publică: doar coloanele necesare, doar mesaje aprobate.
create view approved_messages with (security_invoker = off) as
  select id, text, cat, name, at from messages where status = 'approved';
revoke all on approved_messages from anon, authenticated;
grant select on approved_messages to anon;

create function purge_submit_log() returns void language sql security definer set search_path = public as
$$ delete from submit_log where at < now() - interval '48 hours' $$;
revoke all on function purge_submit_log() from public, anon, authenticated;
-- Moderare: în Supabase Studio, tabelul messages, filtrul status = 'pending'. Se schimbă status și reviewed_at.
