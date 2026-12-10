-- Apply after web_dashboard.sql, preferably in a test project first.
begin;

create table public.sb_blocks (
  blocker_id uuid not null references public.sb_profiles(id) on delete cascade,
  blocked_id uuid not null references public.sb_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.sb_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.sb_profiles(id) on delete cascade,
  reported_id uuid not null references public.sb_profiles(id) on delete cascade,
  reason text not null check (char_length(trim(reason)) between 1 and 1000),
  created_at timestamptz not null default now(),
  check (reporter_id <> reported_id)
);

alter table public.sb_blocks enable row level security;
alter table public.sb_reports enable row level security;
grant select, insert on public.sb_blocks, public.sb_reports to authenticated;

create policy "Users see their own blocks" on public.sb_blocks
  for select to authenticated using (blocker_id = auth.uid());
create policy "Users create their own blocks" on public.sb_blocks
  for insert to authenticated with check (blocker_id = auth.uid());
create policy "Users see their own reports" on public.sb_reports
  for select to authenticated using (reporter_id = auth.uid());
create policy "Users report their matches" on public.sb_reports
  for insert to authenticated with check (
    reporter_id = auth.uid() and exists (
      select 1 from public.sb_matches m
      where auth.uid() in (m.user_1, m.user_2) and reported_id in (m.user_1, m.user_2)
    )
  );

-- This helper checks both directions without exposing the block table to the other member.
create function public.sb_is_blocked(other_user uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.sb_blocks
    where (blocker_id = auth.uid() and blocked_id = other_user)
       or (blocked_id = auth.uid() and blocker_id = other_user)
  );
$$;
revoke all on function public.sb_is_blocked(uuid) from public;
grant execute on function public.sb_is_blocked(uuid) to authenticated;

drop policy "Profiles readable by authenticated users" on public.sb_profiles;
create policy "Profiles hidden between blocked users" on public.sb_profiles
  for select to authenticated using (id = auth.uid() or not public.sb_is_blocked(id));

drop policy "Users see their swipes and incoming likes" on public.sb_swipes;
create policy "Users see unblocked swipes and incoming likes" on public.sb_swipes
  for select to authenticated using (
    (user_id = auth.uid() and not public.sb_is_blocked(target_id))
    or (target_id = auth.uid() and liked and not public.sb_is_blocked(user_id))
  );

drop policy "Users see their matches" on public.sb_matches;
create policy "Users see unblocked matches" on public.sb_matches
  for select to authenticated using (
    (user_1 = auth.uid() and not public.sb_is_blocked(user_2))
    or (user_2 = auth.uid() and not public.sb_is_blocked(user_1))
  );

drop policy "Match participants read messages" on public.sb_messages;
create policy "Unblocked match participants read messages" on public.sb_messages
  for select to authenticated using (
    exists (select 1 from public.sb_matches m where m.id = match_id and auth.uid() in (m.user_1, m.user_2))
  );
drop policy "Match participants send messages" on public.sb_messages;
create policy "Unblocked match participants send messages" on public.sb_messages
  for insert to authenticated with check (
    sender_id = auth.uid() and
    exists (select 1 from public.sb_matches m where m.id = match_id and auth.uid() in (m.user_1, m.user_2))
  );

drop policy "Members read profile photos" on storage.objects;
create policy "Members read unblocked profile photos" on storage.objects
  for select to authenticated using (
    bucket_id = 'soulbond-profile-photos' and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (select 1 from public.sb_profiles p where p.photo_path = storage.objects.name)
    )
  );

create or replace function public.sb_record_swipe(target uuid, is_like boolean)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  first_user uuid;
  second_user uuid;
  matched boolean := false;
begin
  if me is null or target is null or target = me or is_like is null then
    raise exception 'Invalid swipe';
  end if;
  if not exists (select 1 from public.sb_profiles where id = me)
     or not exists (select 1 from public.sb_profiles where id = target)
     or public.sb_is_blocked(target) then
    raise exception 'Profile unavailable';
  end if;
  first_user := least(me, target);
  second_user := greatest(me, target);
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(first_user::text || second_user::text, 0));
  if public.sb_is_blocked(target) then raise exception 'Profile unavailable'; end if;
  insert into public.sb_swipes (user_id, target_id, liked)
    values (me, target, is_like)
    on conflict (user_id, target_id) do update set liked = excluded.liked;
  if is_like and exists (select 1 from public.sb_swipes where user_id = target and target_id = me and liked) then
    insert into public.sb_matches (user_1, user_2)
      values (first_user, second_user) on conflict (user_1, user_2) do nothing;
    matched := true;
  end if;
  return matched;
end;
$$;
revoke all on function public.sb_record_swipe(uuid, boolean) from public;
grant execute on function public.sb_record_swipe(uuid, boolean) to authenticated;

commit;
