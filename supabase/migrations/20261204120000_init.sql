-- Učenie: účty, výsledky, spoločný kalendár a poznámky.
-- Kto čo vidí, strážia pravidlá (row level security) nižšie, nie stránka.
-- Kód krúžku sa vygeneruje náhodne pri spustení, v repozitári nie je.

create extension if not exists pgcrypto with schema extensions;

-- Pomocné funkcie, na ktoré sa z internetu nedá dostať.
create schema if not exists private;
grant usage on schema private to authenticated;

------------------------------------------------------------------ účty

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 24),
  -- meno bez diakritiky a medzier, malými písmenami: podľa neho sa prihlasuje
  slug text not null unique check (char_length(slug) >= 2),
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

create table public.settings (
  id boolean primary key default true check (id),
  class_code text not null check (char_length(class_code) between 6 and 40)
);
insert into public.settings (class_code) values (substr(encode(extensions.gen_random_bytes(8), 'hex'), 1, 10));

create function private.slug(p_name text) returns text
language sql immutable set search_path = '' as $$
  select regexp_replace(
    translate(lower(p_name), 'áäčďéěëíĺľňóôöőŕřšťúůüűýž', 'aacdeeeillnoooorrstuuuuyz'),
    '[\s._-]+', '', 'g')
$$;

create function private.clean_name(p_name text) returns text
language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'))
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin')
$$;

create function private.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()))
$$;

-- Účet vzniká len cez register(). Bežnú registráciu Supabase (e-mailom, bez kódu) toto zastaví.
create function private.guard_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(current_setting('ucenie.register', true), '') <> 'ano' then
    raise exception 'registration is closed';
  end if;
  return new;
end $$;
create trigger guard_signup before insert on auth.users for each row execute function private.guard_signup();

/*
 * Nový účet: meno, heslo a kód krúžku. Prvý účet je správca.
 * Supabase vyžaduje e-mail, preto dostane vymyslený podľa id; nikam sa nič neposiela.
 * Vráti 'ok', 'name', 'taken', 'password' alebo 'code'.
 */
create function public.register(p_name text, p_password text, p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := gen_random_uuid();
  v_name text := private.clean_name(p_name);
  v_slug text := private.slug(v_name);
  v_email text := v_id || '@ucenie.invalid';
begin
  if not exists (select 1 from public.settings where class_code = btrim(coalesce(p_code, ''))) then
    perform pg_sleep(0.5); -- spomalí hádanie kódu
    return 'code';
  end if;
  if char_length(v_name) not between 2 and 24 or char_length(v_slug) < 2 then return 'name'; end if;
  if char_length(coalesce(p_password, '')) < 8 or octet_length(p_password) > 72 then return 'password'; end if;

  perform pg_advisory_xact_lock(7140); -- dvaja naraz: len jeden môže byť prvý a meno je jedinečné
  if exists (select 1 from public.profiles where slug = v_slug) then return 'taken'; end if;

  perform set_config('ucenie.register', 'ano', true);
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    extensions.crypt(p_password, extensions.gen_salt('bf', 10)), now(),
    '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
  );
  insert into auth.identities (provider_id, user_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  values (v_id::text, v_id, 'email', jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), now(), now(), now());
  insert into public.profiles (id, name, slug, role)
  values (v_id, v_name, v_slug, case when exists (select 1 from public.profiles) then 'member' else 'admin' end);
  return 'ok';
end $$;

/* Meno -> prihlasovací e-mail. Neznáme meno dostane adresu, ktorá neexistuje, aby zlyhalo až heslo. */
create function public.login_email(p_name text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((select id from public.profiles where slug = private.slug(private.clean_name(p_name))), gen_random_uuid()) || '@ucenie.invalid'
$$;

create function public.change_name(p_name text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := private.clean_name(p_name);
  v_slug text := private.slug(v_name);
begin
  if char_length(v_name) not between 2 and 24 or char_length(v_slug) < 2 then return 'name'; end if;
  update public.profiles set name = v_name, slug = v_slug where id = (select auth.uid());
  return 'ok';
exception when unique_violation then
  return 'taken';
end $$;

/* Správca nastaví nové heslo človeku, ktorý ho zabudol, a odhlási ho na všetkých zariadeniach. */
create function public.admin_set_password(p_member uuid, p_password text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not allowed'; end if;
  if char_length(coalesce(p_password, '')) < 8 or octet_length(p_password) > 72 then return 'password'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf', 10)), updated_at = now()
  where id = p_member and exists (select 1 from public.profiles where id = p_member);
  delete from auth.sessions where user_id = p_member;
  return 'ok';
end $$;

/* Účet môže zmazať jeho majiteľ alebo správca. Zmiznú s ním výsledky, udalosti aj poznámky. Posledný správca sa zmazať nedá, kým má krúžok členov. */
create function public.remove_member(p_member uuid) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if p_member is distinct from (select auth.uid()) and not private.is_admin() then raise exception 'not allowed'; end if;
  if exists (select 1 from public.profiles where id = p_member and role = 'admin')
    and not exists (select 1 from public.profiles where id <> p_member and role = 'admin')
    and exists (select 1 from public.profiles where id <> p_member) then return 'last_admin'; end if;
  delete from auth.users where id = p_member and exists (select 1 from public.profiles where id = p_member);
  return 'ok';
end $$;

create function public.admin_set_role(p_member uuid, p_role text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not allowed'; end if;
  if p_role = 'member' and not exists (select 1 from public.profiles where id <> p_member and role = 'admin') then return 'last_admin'; end if;
  update public.profiles set role = p_role where id = p_member;
  return 'ok';
end $$;

alter table public.profiles enable row level security;
alter table public.settings enable row level security;
create policy "členovia vidia mená" on public.profiles for select to authenticated using ((select private.is_member()));
create policy "kód vidí správca" on public.settings for select to authenticated using ((select private.is_admin()));
create policy "kód mení správca" on public.settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

------------------------------------------------------------------ výsledky

-- Jeden riadok je jeden záznam: zodpovedaná otázka, hotová kapitola, body... Zmazaný záznam má value null.
create table public.progress (
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  key text not null check (char_length(key) <= 200),
  value jsonb check (pg_column_size(value) < 20000),
  updated_at timestamptz not null default now(),
  primary key (owner, key)
);
create index progress_changes on public.progress (owner, updated_at);

create function private.touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end $$;
create trigger touch before insert or update on public.progress for each row execute function private.touch();

alter table public.progress enable row level security;
create policy "výsledky vidí a mení len vlastník" on public.progress for all to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));

------------------------------------------------------------------ kalendár

create table public.events (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  date date not null,
  end_date date check (end_date >= date),
  time text check (time ~ '^\d\d:\d\d$'),
  subject text check (char_length(subject) <= 80),
  note text check (char_length(note) <= 2000),
  shared boolean not null default false,
  updated_at timestamptz not null default now()
);
create index events_owner on public.events (owner);
create trigger touch before insert or update on public.events for each row execute function private.touch();

alter table public.events enable row level security;
create policy "spoločné vidí krúžok, súkromné autor" on public.events for select to authenticated
  using (owner = (select auth.uid()) or (shared and (select private.is_member())));
create policy "pridáva každý sám za seba" on public.events for insert to authenticated
  with check (owner = (select auth.uid()));
create policy "mení autor, spoločné aj správca" on public.events for update to authenticated
  using (owner = (select auth.uid()) or (shared and (select private.is_admin())))
  with check (owner = (select auth.uid()) or (shared and (select private.is_admin())));
create policy "maže autor, spoločné aj správca" on public.events for delete to authenticated
  using (owner = (select auth.uid()) or (shared and (select private.is_admin())));

------------------------------------------------------------------ poznámky

-- Poznámky jedného človeka k jednej kapitole (týždňu).
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  subject text not null check (char_length(subject) <= 80),
  chapter text not null check (char_length(chapter) <= 80),
  created_at timestamptz not null default now(),
  unique (owner, subject, chapter)
);

-- Obsah strany je zbalený text (ťahy pera, text, odkazy na obrázky). rev sa zvýši pri každom uložení.
create table public.note_pages (
  id uuid primary key default gen_random_uuid(),
  note uuid not null references public.notes (id) on delete cascade,
  position double precision not null,
  data text not null default '' check (char_length(data) <= 2000000),
  rev integer not null default 1,
  editor uuid default auth.uid() references public.profiles (id) on delete set null,
  edited_at timestamptz not null default now()
);
create index note_pages_note on public.note_pages (note);

-- Komu vlastník poznámky ukázal: buď jednu kapitolu (note), alebo celý predmet vrátane budúcich (subject).
create table public.note_access (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  member uuid not null references public.profiles (id) on delete cascade,
  note uuid references public.notes (id) on delete cascade,
  subject text check (char_length(subject) <= 80),
  can_write boolean not null default false,
  check (num_nonnulls(note, subject) = 1),
  check (member <> owner),
  unique (owner, member, note),
  unique (owner, member, subject)
);
create index note_access_member on public.note_access (member);
create index note_access_note on public.note_access (note);

create function private.owns_note(p_note uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.notes where id = p_note and owner = (select auth.uid()))
$$;

-- p_write: stačí čítať, alebo treba právo písať
create function private.can_open(p_note uuid, p_write boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.notes n
    where n.id = p_note and (
      n.owner = (select auth.uid())
      or exists (
        select 1 from public.note_access a
        where a.owner = n.owner and a.member = (select auth.uid())
          and (a.note = n.id or a.subject = n.subject)
          and (a.can_write or not p_write)
      )
    )
  )
$$;

create function private.page_saved() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.note := old.note;
    if new.data is distinct from old.data then
      new.rev := old.rev + 1;
      new.editor := auth.uid();
      new.edited_at := now();
    else
      new.rev := old.rev;
    end if;
  else
    new.rev := 1;
    new.editor := auth.uid();
    new.edited_at := now();
  end if;
  return new;
end $$;
create trigger page_saved before insert or update on public.note_pages for each row execute function private.page_saved();

alter table public.notes enable row level security;
alter table public.note_pages enable row level security;
alter table public.note_access enable row level security;

create policy "poznámky vidí vlastník a pozvaní" on public.notes for select to authenticated
  using (owner = (select auth.uid()) or (select private.can_open(id, false)));
create policy "poznámky zakladá vlastník" on public.notes for insert to authenticated with check (owner = (select auth.uid()));
create policy "poznámky maže vlastník" on public.notes for delete to authenticated using (owner = (select auth.uid()));

create policy "strany vidí, kto vidí poznámky" on public.note_pages for select to authenticated using (private.can_open(note, false));
create policy "strany pridáva, kto môže písať" on public.note_pages for insert to authenticated with check (private.can_open(note, true));
create policy "strany mení, kto môže písať" on public.note_pages for update to authenticated
  using (private.can_open(note, true)) with check (private.can_open(note, true));
create policy "strany maže vlastník" on public.note_pages for delete to authenticated using (private.owns_note(note));

create policy "prístup vidí vlastník a pozvaný" on public.note_access for select to authenticated
  using (owner = (select auth.uid()) or member = (select auth.uid()));
create policy "prístup dáva vlastník" on public.note_access for insert to authenticated
  with check (owner = (select auth.uid()) and (note is null or private.owns_note(note)));
create policy "prístup mení vlastník" on public.note_access for update to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()) and (note is null or private.owns_note(note)));
create policy "prístup ruší vlastník" on public.note_access for delete to authenticated
  using (owner = (select auth.uid()));
-- pozvaný sa môže zo zdieľaných poznámok odhlásiť sám
create policy "pozvaný môže odísť" on public.note_access for delete to authenticated using (member = (select auth.uid()));

/* Stav strán otvorených poznámok bez ich obsahu. busy: práve tam píše niekto iný. */
create function public.note_state(p_note uuid)
returns table (id uuid, "position" double precision, rev integer, editor uuid, edited_at timestamptz, busy boolean)
language sql stable set search_path = '' as $$
  select p.id, p.position, p.rev, p.editor, p.edited_at,
    p.editor is distinct from (select auth.uid()) and p.rev > 1 and p.edited_at > now() - interval '20 seconds'
  from public.note_pages p where p.note = p_note order by p.position, p.id
$$;

------------------------------------------------------------------ obrázky v poznámkach

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('note-images', 'note-images', false, 3145728, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- Súbor sa volá <id poznámok>/<id obrázka>. Zlé meno znamená null, teda bez prístupu.
create function private.image_note(p_name text) returns uuid
language sql immutable set search_path = '' as $$
  select case when p_name ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/[0-9a-f-]{36}$' then split_part(p_name, '/', 1)::uuid end
$$;
create policy "obrázky vidí, kto vidí poznámky" on storage.objects for select to authenticated
  using (bucket_id = 'note-images' and private.can_open(private.image_note(name), false));
create policy "obrázky vkladá, kto môže písať" on storage.objects for insert to authenticated
  with check (bucket_id = 'note-images' and private.can_open(private.image_note(name), true));
create policy "obrázky maže vlastník poznámok" on storage.objects for delete to authenticated
  using (bucket_id = 'note-images' and private.owns_note(private.image_note(name)));

------------------------------------------------------------------ práva

/* Denné zavolanie z Vercelu, aby sa bezplatný projekt neuspal. */
create function public.ping() returns timestamptz language sql volatile set search_path = '' as $$ select now() $$;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles, public.settings to authenticated;
grant update (class_code) on public.settings to authenticated;
grant select, insert, update on public.progress to authenticated;
grant select, insert, update, delete on public.events to authenticated;
grant select, insert, delete on public.notes to authenticated;
grant select, insert, delete on public.note_pages to authenticated;
grant update (data, position) on public.note_pages to authenticated;
grant select, insert, delete on public.note_access to authenticated;
grant update (can_write) on public.note_access to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function public.register(text, text, text), public.login_email(text), public.ping() to anon, authenticated;
grant execute on function public.change_name(text), public.admin_set_password(uuid, text), public.admin_set_role(uuid, text),
  public.remove_member(uuid), public.note_state(uuid) to authenticated;
grant execute on function private.is_admin(), private.is_member(), private.owns_note(uuid), private.can_open(uuid, boolean),
  private.image_note(text) to authenticated;
