-- Apply the dashboard, safety, nearby, discovery and account-request SQL first.
begin;

alter table public.sb_profiles
  add column is_admin boolean not null default false,
  add column is_banned boolean not null default false;

create function public.sb_is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.sb_profiles
    where id = auth.uid() and is_admin and not is_banned
  );
$$;
revoke all on function public.sb_is_admin() from public;
grant execute on function public.sb_is_admin() to authenticated;

create function public.sb_is_active_account()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from auth.users where id = auth.uid())
    and not exists (select 1 from public.sb_profiles where id = auth.uid() and is_banned);
$$;
revoke all on function public.sb_is_active_account() from public;
grant execute on function public.sb_is_active_account() to authenticated;

create function public.sb_protect_moderation_flags()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.sb_is_admin() then
    if tg_op = 'INSERT' and (new.is_admin or new.is_banned) then
      raise exception 'Moderation flags require an administrator';
    elsif tg_op = 'UPDATE' and
      (new.is_admin is distinct from old.is_admin or new.is_banned is distinct from old.is_banned) then
      raise exception 'Moderation flags require an administrator';
    end if;
  end if;
  return new;
end;
$$;
create trigger sb_protect_moderation_flags
  before insert or update on public.sb_profiles
  for each row execute function public.sb_protect_moderation_flags();

-- Discovery and swipe functions call this helper, including when bypassing RLS.
create or replace function public.sb_is_blocked(other_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select not public.sb_is_active_account()
    or exists (select 1 from public.sb_profiles where id = other_user and is_banned)
    or exists (
      select 1 from public.sb_blocks
      where (blocker_id = auth.uid() and blocked_id = other_user)
         or (blocked_id = auth.uid() and blocker_id = other_user)
    );
$$;

create or replace function public.sb_record_activity() returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.sb_is_active_account()
     or not exists (select 1 from public.sb_profiles where id = auth.uid()) then
    raise exception 'Profile unavailable';
  end if;
  insert into public.sb_profile_activity (user_id, last_active_at)
  values (auth.uid(), pg_catalog.now())
  on conflict (user_id) do update set last_active_at = excluded.last_active_at;
end;
$$;

create policy "Active accounts read profiles" on public.sb_profiles
  as restrictive for select to authenticated
  using (public.sb_is_active_account() or id = auth.uid());
create policy "Active accounts insert profiles" on public.sb_profiles
  as restrictive for insert to authenticated with check (public.sb_is_active_account());
create policy "Active accounts update profiles" on public.sb_profiles
  as restrictive for update to authenticated
  using (public.sb_is_active_account()) with check (public.sb_is_active_account());
create policy "Active accounts delete profiles" on public.sb_profiles
  as restrictive for delete to authenticated using (public.sb_is_active_account());
create policy "Hide banned profiles" on public.sb_profiles
  as restrictive for select to authenticated
  using (not is_banned or id = auth.uid() or public.sb_is_admin());

do $$
declare table_name text;
begin
  foreach table_name in array array['sb_swipes', 'sb_matches', 'sb_messages', 'sb_locations',
    'sb_blocks', 'sb_reports', 'sb_account_requests', 'sb_verified_profiles']
  loop
    execute pg_catalog.format(
      'create policy "Active accounts only" on public.%I as restrictive for all to authenticated using (public.sb_is_active_account()) with check (public.sb_is_active_account())',
      table_name
    );
  end loop;
end;
$$;

create policy "Active accounts use profile photos" on storage.objects
  as restrictive for all to authenticated
  using (bucket_id <> 'soulbond-profile-photos' or public.sb_is_active_account())
  with check (bucket_id <> 'soulbond-profile-photos' or public.sb_is_active_account());

grant select, update, delete on public.sb_account_requests, public.sb_reports, public.sb_blocks to authenticated;
grant delete on public.sb_profiles to authenticated;
grant select, insert, delete on public.sb_verified_profiles to authenticated;

create policy "Admins manage profiles" on public.sb_profiles
  for all to authenticated using (public.sb_is_admin()) with check (public.sb_is_admin());
create policy "Admins view matches" on public.sb_matches
  for select to authenticated using (public.sb_is_admin());
create policy "Admins manage account requests" on public.sb_account_requests
  for all to authenticated using (public.sb_is_admin()) with check (public.sb_is_admin());
create policy "Admins manage reports" on public.sb_reports
  for all to authenticated using (public.sb_is_admin()) with check (public.sb_is_admin());
create policy "Admins manage blocks" on public.sb_blocks
  for all to authenticated using (public.sb_is_admin()) with check (public.sb_is_admin());
create policy "Admins manage verification" on public.sb_verified_profiles
  for all to authenticated using (public.sb_is_admin()) with check (public.sb_is_admin());

alter table public.sb_reports
  add column status text not null default 'open' check (status in ('open', 'resolved'));
create policy "New reports are open" on public.sb_reports
  as restrictive for insert to authenticated
  with check (status = 'open' or public.sb_is_admin());

alter table public.sb_account_requests drop constraint sb_account_requests_status_check;
alter table public.sb_account_requests add constraint sb_account_requests_status_check
  check (status in ('pending', 'processing', 'completed', 'rejected'));
drop index public.sb_account_requests_one_pending;
create unique index sb_account_requests_one_pending
  on public.sb_account_requests (user_id, kind) where status in ('pending', 'processing');

create function public.sb_admin_review_verification(request_id bigint, approve boolean)
returns void language plpgsql security definer set search_path = ''
as $$
declare target uuid;
begin
  if not public.sb_is_admin() or approve is null then
    raise exception 'Access denied';
  end if;
  select user_id into target from public.sb_account_requests
    where id = request_id and kind = 'verification' and status = 'pending' for update;
  if target is null then raise exception 'Pending verification request not found'; end if;
  if approve then
    insert into public.sb_verified_profiles (user_id) values (target) on conflict do nothing;
  end if;
  update public.sb_account_requests set status = case when approve then 'completed' else 'rejected' end
    where id = request_id;
end;
$$;
revoke all on function public.sb_admin_review_verification(bigint, boolean) from public;
grant execute on function public.sb_admin_review_verification(bigint, boolean) to authenticated;

-- A real, confirmed account and completed profile are required; do not invent
-- dating-profile fields or let an unverified email claim administrator access.
do $$
declare
  admin_id uuid;
  confirmed_at timestamptz;
  banned boolean;
begin
  begin
    select id, email_confirmed_at into strict admin_id, confirmed_at
    from auth.users
    where pg_catalog.lower(email) = 'ranisumila7@gmail.com'
    for update;
  exception
    when no_data_found then
      raise exception 'Create and confirm the designated admin account and complete its profile before applying this migration';
    when too_many_rows then
      raise exception 'Multiple accounts match the designated admin email; resolve the ambiguity before applying this migration';
  end;
  if confirmed_at is null then
    raise exception 'Confirm the designated admin account email before applying this migration';
  end if;
  select is_banned into banned from public.sb_profiles where id = admin_id for update;
  if not found then
    raise exception 'Complete the designated admin account profile before applying this migration';
  end if;
  if banned then
    raise exception 'The designated admin account is banned; review its status before applying this migration';
  end if;
  update public.sb_profiles set is_admin = true where id = admin_id;
end;
$$;

commit;
