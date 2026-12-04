-- Registrácia bez kódu: účet si založí ktokoľvek, stačí meno a heslo s aspoň jedným znakom.

drop function public.register(text, text, text);
drop table public.settings;

/*
 * Nový účet: meno a heslo. Prvý účet je správca.
 * Supabase vyžaduje e-mail, preto dostane vymyslený podľa id; nikam sa nič neposiela.
 * Vráti 'ok', 'name', 'taken' alebo 'password'.
 */
create function public.register(p_name text, p_password text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := gen_random_uuid();
  v_name text := private.clean_name(p_name);
  v_slug text := private.slug(v_name);
  v_email text := v_id || '@ucenie.invalid';
begin
  if char_length(v_name) not between 2 and 24 or char_length(v_slug) < 2 then return 'name'; end if;
  -- bcrypt berie najviac 72 bajtov
  if octet_length(coalesce(p_password, '')) not between 1 and 72 then return 'password'; end if;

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

/* Vlastné heslo. Supabase cez svoje API nedovolí menej ako 6 znakov. Ostatné zariadenia sa odhlásia. */
create function public.change_password(p_password text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if octet_length(coalesce(p_password, '')) not between 1 and 72 then return 'password'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf', 10)), updated_at = now()
  where id = (select auth.uid());
  delete from auth.sessions where user_id = (select auth.uid()) and id::text is distinct from (select auth.jwt()) ->> 'session_id';
  return 'ok';
end $$;

create or replace function public.admin_set_password(p_member uuid, p_password text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not allowed'; end if;
  if octet_length(coalesce(p_password, '')) not between 1 and 72 then return 'password'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf', 10)), updated_at = now()
  where id = p_member and exists (select 1 from public.profiles where id = p_member);
  delete from auth.sessions where user_id = p_member;
  return 'ok';
end $$;

revoke execute on function public.register(text, text), public.change_password(text) from public, anon, authenticated;
grant execute on function public.register(text, text) to anon, authenticated;
grant execute on function public.change_password(text) to authenticated;
