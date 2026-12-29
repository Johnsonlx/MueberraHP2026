-- Müberra Nutrition – Datenbankschema
-- Grundprinzip: Entwürfe (content_items) und veröffentlichte Inhalte (content_published)
-- liegen in getrennten Tabellen. Besucher haben ausschließlich Leserecht auf Letztere.

create type public.staff_role as enum ('admin', 'editor', 'tech');
create type public.request_status as enum ('new', 'open', 'done', 'archived');

-- ───────────────────────── Benutzer ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '',
  role public.staff_role not null default 'editor',
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create function public.my_role() returns public.staff_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid() and active
$$;
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() = 'admin', false)
$$;
create function public.can_edit() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() in ('admin', 'editor'), false)
$$;
create function public.can_configure() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.my_role() in ('admin', 'tech'), false)
$$;
create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.my_role() is not null
$$;

-- Nur Konten, die der Server mit einer Rolle in app_metadata anlegt, werden aktiv.
-- app_metadata kann von Benutzern selbst nicht verändert werden.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name, role, active)
  values (
    new.id, coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data ->> 'name', ''), 120),
    case when new.raw_app_meta_data ->> 'staff_role' in ('admin', 'editor', 'tech')
      then (new.raw_app_meta_data ->> 'staff_role')::public.staff_role else 'editor' end,
    coalesce(new.raw_app_meta_data ->> 'staff_role' in ('admin', 'editor', 'tech'), false)
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Supabase Auth schreibt app_metadata erst nach dem Anlegen des Kontos. Daher zusätzlich auf die Vergabe reagieren.
create function public.handle_staff_role() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.raw_app_meta_data ->> 'staff_role' in ('admin', 'editor', 'tech') then
    update public.profiles set role = (new.raw_app_meta_data ->> 'staff_role')::public.staff_role, active = true where id = new.id;
  end if;
  return new;
end $$;
create trigger on_staff_role_granted after update of raw_app_meta_data on auth.users
  for each row when (old.raw_app_meta_data ->> 'staff_role' is distinct from new.raw_app_meta_data ->> 'staff_role')
  execute function public.handle_staff_role();

-- Es muss immer mindestens ein aktiver Administrator übrig bleiben.
create function public.guard_last_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'admin' and old.active
     and (tg_op = 'DELETE' or new.role <> 'admin' or not new.active)
     and not exists (select 1 from public.profiles where role = 'admin' and active and id <> old.id)
  then raise exception 'LAST_ADMIN'; end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
create trigger guard_last_admin before update or delete on public.profiles
  for each row execute function public.guard_last_admin();

-- ───────────────────────── Medien ─────────────────────────
create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,               -- Ordner im Bucket; darin liegen {breite}.webp
  widths int[] not null,
  width int not null,
  height int not null,
  filename text not null,
  folder text not null default 'general',
  alt jsonb not null default '{}',         -- { tr, en, de }
  bytes int not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ───────────────────────── Inhalte ─────────────────────────
-- data = { shared: {...}, tr: {...}, en: {...}, de: {...} }; Felder: src/config/content.ts
create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('page','service','article','category','faq','faq_category','tip','social','testimonial')),
  key text,
  sort int not null default 0,
  visible boolean not null default true,
  data jsonb not null default '{}',
  version int not null default 1,
  published_version int,
  publish_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null,
  unique (kind, key)
);
create index on public.content_items (kind, sort) where deleted_at is null;

create table public.content_published (
  item_id uuid primary key references public.content_items (id) on delete cascade,
  kind text not null,
  key text,
  sort int not null default 0,
  visible boolean not null default true,
  data jsonb not null,
  publish_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.content_published (kind, sort);
create unique index published_slug_tr on public.content_published (kind, (data -> 'tr' ->> 'slug')) where data -> 'tr' ->> 'slug' is not null;
create unique index published_slug_en on public.content_published (kind, (data -> 'en' ->> 'slug')) where data -> 'en' ->> 'slug' is not null;
create unique index published_slug_de on public.content_published (kind, (data -> 'de' ->> 'slug')) where data -> 'de' ->> 'slug' is not null;

create table public.content_revisions (
  id bigint generated always as identity primary key,
  item_id uuid not null references public.content_items (id) on delete cascade,
  data jsonb not null,
  action text not null,                    -- save | autosave | publish
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.content_revisions (item_id, created_at desc);

-- ───────────────────────── Einstellungen, Anfragen, Protokoll ─────────────────────────
create table public.settings (
  key text primary key check (key in ('public', 'private')),
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
insert into public.settings (key, data) values ('public', '{}'), ('private', '{"retentionMonths": 6}');

create table public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 120),
  email text not null check (char_length(email) <= 200),
  phone text not null default '' check (char_length(phone) <= 40),
  lang text not null check (lang in ('tr', 'en', 'de')),
  service text not null default '' check (char_length(service) <= 200),
  message text not null check (char_length(message) <= 4000),
  status public.request_status not null default 'new',
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index on public.contact_requests (created_at desc);

create table public.activity_log (
  id bigint generated always as identity primary key,
  actor uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  created_at timestamptz not null default now()
);
create index on public.activity_log (created_at desc);

create table public.rate_limits (
  key text primary key,
  hits int not null default 0,
  reset_at timestamptz not null
);

-- ───────────────────────── Trigger ─────────────────────────
create function public.log_activity(p_action text, p_entity text, p_id text) returns void
language sql security definer set search_path = '' as $$
  insert into public.activity_log (actor, action, entity, entity_id)
  values ((select id from public.profiles where id = auth.uid()), p_action, p_entity, p_id)
$$;

create function public.before_item_update() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.data is distinct from old.data then
    new.version := old.version + 1;
    new.updated_at := now();
    new.updated_by := auth.uid();
  end if;
  return new;
end $$;
create trigger before_item_update before update on public.content_items
  for each row execute function public.before_item_update();

create function public.after_item_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  mode text := coalesce(nullif(current_setting('app.mode', true), ''), 'save');
  last_id bigint;
begin
  if tg_op = 'INSERT' or new.data is distinct from old.data then
    -- Automatische Speicherungen derselben Person werden 15 Minuten lang zusammengefasst.
    if mode = 'autosave' then
      select r.id into last_id from (
        select id, action, created_by, created_at from public.content_revisions
        where item_id = new.id order by id desc limit 1) r
      where r.action = 'autosave' and r.created_by is not distinct from auth.uid()
        and r.created_at > now() - interval '15 minutes';
    end if;
    if last_id is not null then
      update public.content_revisions set data = new.data where id = last_id;
    else
      insert into public.content_revisions (item_id, data, action, created_by)
      values (new.id, new.data, mode, (select id from public.profiles where id = auth.uid()));
      perform public.log_activity(case when tg_op = 'INSERT' then 'create' else 'edit' end, new.kind, new.id::text);
    end if;
  end if;
  if tg_op = 'UPDATE' then
    update public.content_published set sort = new.sort, visible = new.visible
      where item_id = new.id and (sort, visible) is distinct from (new.sort, new.visible);
    if new.deleted_at is not null and old.deleted_at is null then
      delete from public.content_published where item_id = new.id;
      perform public.log_activity('trash', new.kind, new.id::text);
    elsif new.deleted_at is null and old.deleted_at is not null then
      perform public.log_activity('restore', new.kind, new.id::text);
    end if;
  end if;
  return new;
end $$;
create trigger after_item_change after insert or update on public.content_items
  for each row execute function public.after_item_change();

create function public.log_admin_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.log_activity(lower(tg_op), tg_table_name,
    coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id', to_jsonb(new) ->> 'key'));
  return coalesce(new, old);
end $$;
create trigger log_settings after update on public.settings for each row execute function public.log_admin_change();
create trigger log_profiles after insert or update on public.profiles for each row execute function public.log_admin_change();
create trigger log_requests after update or delete on public.contact_requests for each row execute function public.log_admin_change();
create trigger log_media after insert or delete on public.media for each row execute function public.log_admin_change();

-- ───────────────────────── Redaktionsfunktionen (laufen mit den Rechten des Benutzers) ─────────────────────────
create function public.save_item(p_id uuid, p_data jsonb, p_version int, p_autosave boolean default false)
returns int language plpgsql set search_path = '' as $$
declare v int;
begin
  perform set_config('app.mode', case when p_autosave then 'autosave' else 'save' end, true);
  update public.content_items set data = p_data
    where id = p_id and version = p_version and deleted_at is null returning version into v;
  if v is null then raise exception 'VERSION_CONFLICT'; end if;
  return v;
end $$;

create function public.publish_item(p_id uuid, p_version int, p_snapshot jsonb, p_publish_at timestamptz default now())
returns void language plpgsql set search_path = '' as $$
declare it public.content_items;
begin
  update public.content_items set published_version = version, publish_at = p_publish_at
    where id = p_id and version = p_version and deleted_at is null returning * into it;
  if it.id is null then raise exception 'VERSION_CONFLICT'; end if;
  insert into public.content_published (item_id, kind, key, sort, visible, data, publish_at)
  values (it.id, it.kind, it.key, it.sort, it.visible, p_snapshot, p_publish_at)
  on conflict (item_id) do update set data = excluded.data, publish_at = excluded.publish_at,
    sort = excluded.sort, visible = excluded.visible, updated_at = now();
  perform public.log_own('publish', it.kind, it.id::text);
end $$;

create function public.unpublish_item(p_id uuid) returns void
language plpgsql set search_path = '' as $$
declare k text;
begin
  update public.content_items set published_version = null, publish_at = null where id = p_id returning kind into k;
  if k is null then raise exception 'NOT_FOUND'; end if;
  delete from public.content_published where item_id = p_id;
  perform public.log_own('unpublish', k, p_id::text);
end $$;

create function public.reorder_items(p_ids uuid[]) returns void
language sql set search_path = '' as $$
  update public.content_items c set sort = o.ord
  from unnest(p_ids) with ordinality as o (id, ord) where c.id = o.id
$$;

-- Protokolleintrag für angemeldete Mitarbeitende
create function public.log_own(p_action text, p_entity text, p_id text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then raise exception 'FORBIDDEN'; end if;
  perform public.log_activity(left(p_action, 40), left(p_entity, 40), left(p_id, 80));
end $$;

-- ───────────────────────── Nur für den Server (service_role) ─────────────────────────
create function public.hit_rate_limit(p_key text, p_max int, p_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare h int;
begin
  insert into public.rate_limits as r (key, hits, reset_at)
  values (p_key, 1, now() + make_interval(secs => p_seconds))
  on conflict (key) do update set
    hits = case when r.reset_at < now() then 1 else r.hits + 1 end,
    reset_at = case when r.reset_at < now() then excluded.reset_at else r.reset_at end
  returning hits into h;
  return h <= p_max;
end $$;

create function public.cleanup_personal_data() returns int
language plpgsql security definer set search_path = '' as $$
declare n int; m int;
begin
  select greatest(1, least(36, coalesce((data ->> 'retentionMonths')::int, 6))) into m from public.settings where key = 'private';
  delete from public.contact_requests where created_at < now() - make_interval(months => m);
  get diagnostics n = row_count;
  delete from public.activity_log where created_at < now() - interval '12 months';
  delete from public.rate_limits where reset_at < now() - interval '1 day';
  return n;
end $$;

-- ───────────────────────── Rechte ─────────────────────────
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.my_role(), public.is_admin(), public.can_edit(), public.can_configure(), public.is_staff() to anon, authenticated;
grant execute on function public.save_item, public.publish_item, public.unpublish_item, public.reorder_items, public.log_own to authenticated;
grant execute on all functions in schema public to service_role;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.content_published, public.media, public.settings to anon, authenticated;
grant select, insert, update, delete on public.content_items, public.content_published, public.media to authenticated;
grant select on public.content_revisions, public.activity_log, public.profiles to authenticated;
grant update (name, role, active) on public.profiles to authenticated;
grant update (data, updated_at) on public.settings to authenticated;
grant select, delete on public.contact_requests to authenticated;
grant update (status) on public.contact_requests to authenticated;

alter table public.profiles enable row level security;
alter table public.media enable row level security;
alter table public.content_items enable row level security;
alter table public.content_published enable row level security;
alter table public.content_revisions enable row level security;
alter table public.settings enable row level security;
alter table public.contact_requests enable row level security;
alter table public.activity_log enable row level security;
alter table public.rate_limits enable row level security;   -- bewusst ohne Policy

create policy "eigenes Profil lesen" on public.profiles for select to authenticated using (id = (select auth.uid()) or (select public.is_staff()));
create policy "Admin verwaltet Profile" on public.profiles for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Medien öffentlich lesen" on public.media for select to anon, authenticated using (true);
create policy "Medien anlegen" on public.media for insert to authenticated with check ((select public.can_edit()));
create policy "Medien ändern" on public.media for update to authenticated using ((select public.can_edit())) with check ((select public.can_edit()));
create policy "Medien löschen" on public.media for delete to authenticated using ((select public.can_edit()));

create policy "Entwürfe lesen" on public.content_items for select to authenticated using ((select public.is_staff()));
create policy "Entwürfe anlegen" on public.content_items for insert to authenticated with check ((select public.can_edit()));
create policy "Entwürfe ändern" on public.content_items for update to authenticated using ((select public.can_edit())) with check ((select public.can_edit()));
create policy "Endgültig löschen nur Admin" on public.content_items for delete to authenticated using ((select public.is_admin()) and deleted_at is not null and kind <> 'page');

create policy "Veröffentlichtes lesen" on public.content_published for select to anon, authenticated using (visible and publish_at <= now());
create policy "Team liest alles Veröffentlichte" on public.content_published for select to authenticated using ((select public.is_staff()));
create policy "Veröffentlichen" on public.content_published for insert to authenticated with check ((select public.can_edit()));
create policy "Veröffentlichung ändern" on public.content_published for update to authenticated using ((select public.can_edit())) with check ((select public.can_edit()));
create policy "Veröffentlichung zurückziehen" on public.content_published for delete to authenticated using ((select public.can_edit()));

create policy "Verlauf lesen" on public.content_revisions for select to authenticated using ((select public.is_staff()));

create policy "Öffentliche Einstellungen lesen" on public.settings for select to anon, authenticated using (key = 'public');
create policy "Interne Einstellungen lesen" on public.settings for select to authenticated using ((select public.can_configure()));
create policy "Einstellungen ändern" on public.settings for update to authenticated using ((select public.can_configure())) with check ((select public.can_configure()));

create policy "Anfragen nur Admin lesen" on public.contact_requests for select to authenticated using ((select public.is_admin()));
create policy "Anfragen nur Admin ändern" on public.contact_requests for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Anfragen nur Admin löschen" on public.contact_requests for delete to authenticated using ((select public.is_admin()));

create policy "Protokoll lesen" on public.activity_log for select to authenticated using ((select public.is_staff()));

-- ───────────────────────── Storage ─────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/webp']) on conflict (id) do nothing;
create policy "Team liest Mediendateien" on storage.objects for select to authenticated using (bucket_id = 'media' and (select public.is_staff()));
create policy "Team lädt Mediendateien hoch" on storage.objects for insert to authenticated with check (bucket_id = 'media' and (select public.can_edit()));
create policy "Team löscht Mediendateien" on storage.objects for delete to authenticated using (bucket_id = 'media' and (select public.can_edit()));
