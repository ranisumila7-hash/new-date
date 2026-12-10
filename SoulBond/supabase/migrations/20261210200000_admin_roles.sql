-- Apply after 20261210190000_admin_panel.sql.
begin;

alter table public.sb_profiles
  add column role text not null default 'user'
  check (role in ('user', 'moderator', 'admin'));

update public.sb_profiles set role = 'admin' where is_admin;

-- Keep the legacy authorization flag and the new role consistent. Only an
-- active administrator may change either field or the ban flag.
create or replace function public.sb_protect_moderation_flags()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.sb_is_admin() then
    if tg_op = 'INSERT' and (new.is_admin or new.is_banned or new.role <> 'user') then
      raise exception 'Moderation flags require an administrator';
    elsif tg_op = 'UPDATE' and
      (new.is_admin is distinct from old.is_admin or new.is_banned is distinct from old.is_banned
       or new.role is distinct from old.role) then
      raise exception 'Moderation flags require an administrator';
    end if;
  end if;
  if tg_op = 'INSERT' then
    if new.is_admin then new.role := 'admin'; end if;
    new.is_admin := new.role = 'admin';
  elsif new.role is distinct from old.role then
    new.is_admin := new.role = 'admin';
  elsif new.is_admin is distinct from old.is_admin then
    new.role := case when new.is_admin then 'admin' else 'user' end;
  end if;
  return new;
end;
$$;

alter table public.sb_reports drop constraint sb_reports_status_check;
alter table public.sb_reports add constraint sb_reports_status_check
  check (status in ('open', 'resolved', 'dismissed'));

-- Return counts only, never message bodies, and check authorization inside the
-- security-definer function rather than granting administrators message access.
create function public.sb_admin_message_counts(match_ids uuid[])
returns table (match_id uuid, message_count bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.sb_is_admin() then raise exception 'Access denied'; end if;
  return query
    select m.match_id, count(*) from public.sb_messages m
    where m.match_id = any(match_ids)
    group by m.match_id;
end;
$$;
revoke all on function public.sb_admin_message_counts(uuid[]) from public;
grant execute on function public.sb_admin_message_counts(uuid[]) to authenticated;

create function public.sb_admin_list_users(search_term text, user_filter text, page_offset integer, page_limit integer)
returns table (
  id uuid, name text, age integer, gender text, interested_in text, bio text,
  photo_path text, created_at timestamptz, looking_for text, vibes text[], is_admin boolean, is_banned boolean,
  role text, verified boolean
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.sb_is_admin() then raise exception 'Access denied'; end if;
  if user_filter is null or user_filter not in ('all', 'verified', 'banned', 'admins')
     or page_offset is null or page_offset < 0 or page_limit is null or page_limit < 1 or page_limit > 100 then
    raise exception 'Invalid user filter or pagination';
  end if;
  return query
    select p.id, p.name, p.age, p.gender, p.interested_in, p.bio, p.photo_path,
      p.created_at, p.looking_for, p.vibes, p.is_admin, p.is_banned, p.role,
      exists (select 1 from public.sb_verified_profiles v where v.user_id = p.id)
    from public.sb_profiles p
    where (coalesce(search_term, '') = '' or pg_catalog.strpos(pg_catalog.lower(p.name), pg_catalog.lower(search_term)) > 0)
      and (user_filter = 'all'
        or (user_filter = 'verified' and exists (select 1 from public.sb_verified_profiles v where v.user_id = p.id))
        or (user_filter = 'banned' and p.is_banned)
        or (user_filter = 'admins' and p.role = 'admin'))
    order by p.created_at desc, p.id
    offset page_offset limit page_limit;
end;
$$;
revoke all on function public.sb_admin_list_users(text, text, integer, integer) from public;
grant execute on function public.sb_admin_list_users(text, text, integer, integer) to authenticated;

commit;
