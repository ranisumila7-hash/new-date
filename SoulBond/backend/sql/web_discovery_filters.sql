-- Apply after web_discovery_distance.sql in a test project first.
begin;

do $$
begin
  if pg_catalog.to_regprocedure('public.sb_nearby_discovery(integer,integer,integer)') is null then
    raise exception 'Apply web_discovery_distance.sql before web_discovery_filters.sql';
  end if;
end;
$$;

alter table public.sb_profiles
  add column looking_for text check (looking_for in ('Serious Relationship', 'Marriage', 'Casual', 'Friends')),
  add column vibes text[] not null default '{}' check (vibes <@ array['Travel','Coffee','Fitness','Music','Movies','Foodie','Art','Gaming']::text[]);

-- Only privileged administrators can change verification; clients cannot read or write this table directly.
create table public.sb_verified_profiles (
  user_id uuid primary key references public.sb_profiles(id) on delete cascade,
  verified_at timestamptz not null default now()
);
create table public.sb_profile_activity (
  user_id uuid primary key references public.sb_profiles(id) on delete cascade,
  last_active_at timestamptz not null
);
alter table public.sb_verified_profiles enable row level security;
alter table public.sb_profile_activity enable row level security;
revoke all on public.sb_verified_profiles, public.sb_profile_activity from public, anon, authenticated;

create function public.sb_record_activity() returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (select 1 from public.sb_profiles where id = auth.uid()) then
    raise exception 'Profile unavailable';
  end if;
  insert into public.sb_profile_activity (user_id, last_active_at)
  values (auth.uid(), pg_catalog.now())
  on conflict (user_id) do update set last_active_at = excluded.last_active_at;
end;
$$;
revoke all on function public.sb_record_activity() from public;
grant execute on function public.sb_record_activity() to authenticated;

create function public.sb_discover_filtered(
  min_age integer, max_age integer, priority_km integer, show_gender text,
  intention text, selected_vibes text[], verified_only boolean, active_only boolean
)
returns table (id uuid, name text, age integer, gender text, interested_in text, bio text, photo_path text, created_at timestamptz, distance_km integer)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if auth.uid() is null or min_age is null or max_age is null or min_age < 18 or max_age > 80 or min_age > max_age
     or (priority_km is not null and (priority_km < 10 or priority_km > 500 or priority_km % 10 <> 0))
     or show_gender is null or show_gender not in ('Everyone', 'Woman', 'Man')
     or intention is null or intention not in ('Any', 'Serious Relationship', 'Marriage', 'Casual', 'Friends')
     or selected_vibes is null or array_position(selected_vibes, null) is not null
     or not selected_vibes <@ array['Travel','Coffee','Fitness','Music','Movies','Foodie','Art','Gaming']::text[]
     or verified_only is null or active_only is null then
    raise exception 'Invalid discovery request';
  end if;
  if priority_km is not null and not exists (select 1 from public.sb_locations where user_id = auth.uid()) then
    raise exception 'Nearby location is not enabled on this account';
  end if;
  return query
    with candidates as (
      select p.id, p.name, p.age, p.gender, p.interested_in, p.bio, p.photo_path, p.created_at,
        own.country_code = other.country_code as same_country,
        case when priority_km is not null and other.latitude is not null then
          6371.0 * pg_catalog.acos(least(1.0, greatest(-1.0,
            pg_catalog.sin(pg_catalog.radians(own.latitude::double precision)) * pg_catalog.sin(pg_catalog.radians(other.latitude::double precision)) +
            pg_catalog.cos(pg_catalog.radians(own.latitude::double precision)) * pg_catalog.cos(pg_catalog.radians(other.latitude::double precision)) *
            pg_catalog.cos(pg_catalog.radians((other.longitude - own.longitude)::double precision))
          )))
        end as distance
      from public.sb_profiles p
      join public.sb_profiles me on me.id = auth.uid()
      left join public.sb_locations own on own.user_id = auth.uid()
      left join public.sb_locations other on other.user_id = p.id and priority_km is not null
      where p.id <> auth.uid()
        and p.age between min_age and max_age
        and (me.interested_in = 'Everyone' or p.gender = me.interested_in)
        and (p.interested_in = 'Everyone' or p.interested_in = me.gender)
        and (show_gender = 'Everyone' or p.gender = show_gender)
        and (intention = 'Any' or p.looking_for = intention)
        and (cardinality(selected_vibes) = 0 or p.vibes && selected_vibes)
        and (not verified_only or exists (select 1 from public.sb_verified_profiles v where v.user_id = p.id))
        and (not active_only or exists (select 1 from public.sb_profile_activity a where a.user_id = p.id and a.last_active_at >= pg_catalog.now() - interval '7 days'))
        and not public.sb_is_blocked(p.id)
        and not exists (select 1 from public.sb_swipes s where s.user_id = auth.uid() and s.target_id = p.id)
    )
    select c.id, c.name, c.age, c.gender, c.interested_in, c.bio, c.photo_path, c.created_at,
      case when c.distance <= priority_km then greatest(10, pg_catalog.ceil(c.distance / 10)::integer * 10) end
    from candidates c
    order by case when c.distance <= priority_km then 0 when priority_km is not null and c.same_country then 1 else 2 end,
      case when c.distance <= priority_km then c.distance end nulls last, c.created_at desc, c.id;
end;
$$;
revoke all on function public.sb_discover_filtered(integer, integer, integer, text, text, text[], boolean, boolean) from public;
grant execute on function public.sb_discover_filtered(integer, integer, integer, text, text, text[], boolean, boolean) to authenticated;
commit;
