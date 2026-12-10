-- Apply after web_dashboard.sql and web_safety.sql, first in a test project.
begin;

do $$
begin
  if pg_catalog.to_regprocedure('public.sb_is_blocked(uuid)') is null then
    raise exception 'Apply web_safety.sql before web_nearby.sql';
  end if;
end;
$$;

create table public.sb_locations (
  user_id uuid primary key references public.sb_profiles(id) on delete cascade,
  latitude numeric(4,1) not null check (latitude between -90 and 90),
  longitude numeric(5,1) not null check (longitude between -180 and 180),
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  updated_at timestamptz not null default now()
);
alter table public.sb_locations enable row level security;
grant select, insert, update, delete on public.sb_locations to authenticated;
create policy "Users manage their own location" on public.sb_locations
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Only eligible profiles and coarse distance buckets are exposed, never coordinates.
create function public.sb_nearby_discovery(min_age integer, max_age integer)
returns table (
  id uuid, name text, age integer, gender text, interested_in text,
  bio text, photo_path text, created_at timestamptz, distance_km integer
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if auth.uid() is null or min_age is null or max_age is null
     or min_age < 18 or max_age > 120 or min_age > max_age then
    raise exception 'Invalid discovery request';
  end if;
  if not exists (select 1 from public.sb_locations where user_id = auth.uid()) then
    raise exception 'Nearby location is not enabled on this account';
  end if;
  return query
    with candidates as (
      select p.id, p.name, p.age, p.gender, p.interested_in, p.bio, p.photo_path, p.created_at,
        own.country_code = other.country_code as same_country,
        case when other.latitude is not null then
          6371.0 * pg_catalog.acos(least(1.0, greatest(-1.0,
            pg_catalog.sin(pg_catalog.radians(own.latitude::double precision)) *
            pg_catalog.sin(pg_catalog.radians(other.latitude::double precision)) +
            pg_catalog.cos(pg_catalog.radians(own.latitude::double precision)) *
            pg_catalog.cos(pg_catalog.radians(other.latitude::double precision)) *
            pg_catalog.cos(pg_catalog.radians((other.longitude - own.longitude)::double precision))
          )))
        end as distance
      from public.sb_profiles p
      join public.sb_profiles me on me.id = auth.uid()
      join public.sb_locations own on own.user_id = auth.uid()
      left join public.sb_locations other on other.user_id = p.id
      where p.id <> auth.uid()
        and p.age between min_age and max_age
        and (me.interested_in = 'Everyone' or p.gender = me.interested_in)
        and (p.interested_in = 'Everyone' or p.interested_in = me.gender)
        and not public.sb_is_blocked(p.id)
        and not exists (select 1 from public.sb_swipes s where s.user_id = auth.uid() and s.target_id = p.id)
    )
    select c.id, c.name, c.age, c.gender, c.interested_in, c.bio, c.photo_path, c.created_at,
      case when c.distance <= 50 then greatest(10, pg_catalog.ceil(c.distance / 10)::integer * 10) end
    from candidates c
    order by case when c.distance <= 50 then 0 when c.same_country then 1 else 2 end,
      case when c.distance <= 50 then c.distance end nulls last, c.created_at desc, c.id;
end;
$$;
revoke all on function public.sb_nearby_discovery(integer, integer) from public;
grant execute on function public.sb_nearby_discovery(integer, integer) to authenticated;

commit;
