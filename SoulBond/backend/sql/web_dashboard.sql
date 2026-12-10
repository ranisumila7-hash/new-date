-- Run once in the SQL Editor of a Supabase test project.
begin;

create table public.sb_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  age integer not null check (age between 18 and 120),
  gender text not null check (gender in ('Man', 'Woman', 'Non-binary')),
  interested_in text not null check (interested_in in ('Man', 'Woman', 'Non-binary', 'Everyone')),
  bio text not null check (char_length(trim(bio)) between 1 and 1000),
  photo_path text not null,
  created_at timestamptz not null default now()
);

create table public.sb_swipes (
  user_id uuid not null references public.sb_profiles(id) on delete cascade,
  target_id uuid not null references public.sb_profiles(id) on delete cascade,
  liked boolean not null,
  created_at timestamptz not null default now(),
  primary key (user_id, target_id),
  check (user_id <> target_id)
);

create table public.sb_matches (
  id uuid primary key default gen_random_uuid(),
  user_1 uuid not null references public.sb_profiles(id) on delete cascade,
  user_2 uuid not null references public.sb_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_1, user_2),
  check (user_1 < user_2)
);

create table public.sb_messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.sb_matches(id) on delete cascade,
  sender_id uuid not null references public.sb_profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index sb_messages_match_created on public.sb_messages(match_id, created_at);

grant select, insert, update on public.sb_profiles to authenticated;
grant select on public.sb_swipes, public.sb_matches to authenticated;
grant select, insert on public.sb_messages to authenticated;

alter table public.sb_profiles enable row level security;
alter table public.sb_swipes enable row level security;
alter table public.sb_matches enable row level security;
alter table public.sb_messages enable row level security;

create policy "Profiles readable by authenticated users" on public.sb_profiles
  for select to authenticated using (true);
create policy "Users create their own profile" on public.sb_profiles
  for insert to authenticated with check (
    id = auth.uid() and split_part(photo_path, '/', 1) = auth.uid()::text
  );
create policy "Users update their own profile" on public.sb_profiles
  for update to authenticated using (id = auth.uid())
  with check (id = auth.uid() and split_part(photo_path, '/', 1) = auth.uid()::text);
create policy "Users see their swipes and incoming likes" on public.sb_swipes
  for select to authenticated using (user_id = auth.uid() or (target_id = auth.uid() and liked));
create policy "Users see their matches" on public.sb_matches
  for select to authenticated using (user_1 = auth.uid() or user_2 = auth.uid());
create policy "Match participants read messages" on public.sb_messages
  for select to authenticated using (
    exists (select 1 from public.sb_matches m where m.id = match_id and auth.uid() in (m.user_1, m.user_2))
  );
create policy "Match participants send messages" on public.sb_messages
  for insert to authenticated with check (
    sender_id = auth.uid() and
    exists (select 1 from public.sb_matches m where m.id = match_id and auth.uid() in (m.user_1, m.user_2))
  );

-- Serialize a pair's swipes so simultaneous likes cannot miss a match.
create function public.sb_record_swipe(target uuid, is_like boolean)
returns boolean
language plpgsql security definer set search_path = ''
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
     or not exists (select 1 from public.sb_profiles where id = target) then
    raise exception 'Profile not found';
  end if;
  first_user := least(me, target);
  second_user := greatest(me, target);
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(first_user::text || second_user::text, 0));
  insert into public.sb_swipes (user_id, target_id, liked)
    values (me, target, is_like)
    on conflict (user_id, target_id) do update set liked = excluded.liked;
  if is_like and exists (select 1 from public.sb_swipes where user_id = me and target_id = target and liked)
     and exists (select 1 from public.sb_swipes where user_id = target and target_id = me and liked) then
    insert into public.sb_matches (user_1, user_2)
      values (first_user, second_user) on conflict (user_1, user_2) do nothing;
    matched := true;
  end if;
  return matched;
end;
$$;
revoke all on function public.sb_record_swipe(uuid, boolean) from public;
grant execute on function public.sb_record_swipe(uuid, boolean) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('soulbond-profile-photos', 'soulbond-profile-photos', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']);

create policy "Members read profile photos" on storage.objects
  for select to authenticated using (bucket_id = 'soulbond-profile-photos');
create policy "Members upload their own profile photos" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'soulbond-profile-photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "Members delete their own profile photos" on storage.objects
  for delete to authenticated using (
    bucket_id = 'soulbond-profile-photos' and (storage.foldername(name))[1] = auth.uid()::text
  );

alter publication supabase_realtime add table public.sb_messages;
commit;
