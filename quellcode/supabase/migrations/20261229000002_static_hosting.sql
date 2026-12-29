-- Betrieb ohne eigenen Server: Die Website liegt als statische Dateien bei Cloudflare Pages
-- und spricht direkt mit Supabase. Alle Prüfungen passieren deshalb in der Datenbank.

-- Geheime Werte, die niemand über die Schnittstelle lesen kann
create table public.app_secrets (key text primary key, value text not null);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from public, anon, authenticated;
insert into public.app_secrets (key, value) values ('ip_salt', gen_random_uuid()::text || gen_random_uuid()::text);

-- Kontaktformular: prüft Eingaben, begrenzt die Anzahl und speichert. Lesen können Besucher nichts.
create function public.submit_contact(
  p_name text, p_email text, p_phone text, p_lang text, p_service uuid, p_message text, p_consent boolean
) returns text language plpgsql security definer set search_path = '' as $$
declare
  h json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  ip text := coalesce(h ->> 'cf-connecting-ip', split_part(coalesce(h ->> 'x-forwarded-for', 'unknown'), ',', 1));
  salt text; svc text := '';
  n text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  m text := btrim(coalesce(p_message, ''));
  e text := btrim(coalesce(p_email, ''));
  p text := btrim(coalesce(p_phone, ''));
begin
  if p_consent is not true or char_length(n) not between 2 and 120 or char_length(m) not between 10 and 4000
     or char_length(e) > 200 or e !~ '^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$'
     or p !~ '^$|^[+()0-9 /.-]{6,40}$' or p_lang is null or p_lang not in ('tr', 'en', 'de') then
    return 'invalid';
  end if;
  select value into salt from public.app_secrets where key = 'ip_salt';
  -- Höchstens 5 Nachrichten je Anschluss und 60 insgesamt pro Stunde. Gespeichert wird nur ein nicht umkehrbarer Code.
  if not public.hit_rate_limit('contact:' || encode(sha256(convert_to(ip || salt, 'UTF8')), 'hex'), 5, 3600)
     or not public.hit_rate_limit('contact-all', 60, 3600) then
    return 'limit';
  end if;
  if p_service is not null then
    select coalesce(left(data -> 'tr' ->> 'title', 200), '') into svc
      from public.content_published where item_id = p_service and kind = 'service' and visible;
  end if;
  insert into public.contact_requests (name, email, phone, lang, service, message) values (n, e, p, p_lang, coalesce(svc, ''), m);
  return 'ok';
end $$;

-- Prüfsumme der veröffentlichten Inhalte. Stimmt sie mit den ausgelieferten Seiten überein, muss nichts nachgeladen werden.
create function public.site_version() returns text
language sql stable set search_path = '' as $$
  with p as (select item_id, sort, data from public.content_published where visible and publish_at <= now()),
       s as (select data from public.settings where key = 'public'),
       used as (select string_agg(data::text, ' ') || coalesce((select data::text from s), '') as t from p)
  select md5(concat_ws('|',
    (select string_agg(item_id::text || sort || md5(data::text), ',' order by item_id) from p),
    (select string_agg(m.id::text || m.path || md5(m.alt::text), ',' order by m.id) from public.media m, used where position(m.id::text in used.t) > 0),
    (select md5(data::text) from s)))
$$;

revoke execute on function public.submit_contact, public.site_version from public, anon, authenticated;
grant execute on function public.submit_contact, public.site_version to anon, authenticated;

-- Alte Anfragen täglich nach der eingestellten Frist löschen
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('mueberra-aufraeumen', '20 3 * * *', 'select public.cleanup_personal_data()');
  else raise notice 'pg_cron ist nicht verfügbar'; end if;
end $$;
