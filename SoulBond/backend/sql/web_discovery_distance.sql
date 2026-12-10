-- Apply after web_nearby.sql, preferably in a test project first.
begin;

do $$
begin
  if pg_catalog.to_regclass('public.sb_locations') is null
     or pg_catalog.to_regprocedure('public.sb_nearby_discovery(integer,integer)') is null then
    raise exception 'Apply web_nearby.sql before web_discovery_distance.sql';
  end if;
end;
$$;

create function public.sb_nearby_discovery(min_age integer, max_age integer, priority_km integer)
returns table (
  id uuid, name text, age integer, gender text, interested_in text,
  bio text, photo_path text, created_at timestamptz, distance_km integer
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if auth.uid() is null or min_age is null or max_age is null or priority_km is null
     or min_age < 18 or max_age > 80 or min_age > max_age
     or priority_km < 10 or priority_km > 500 or priority_km % 10 <> 0 then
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
      case when c.distance <= priority_km then greatest(10, pg_catalog.ceil(c.distance / 10)::integer * 10) end
    from candidates c
    order by case when c.distance <= priority_km then 0 when c.same_country then 1 else 2 end,
      case when c.distance <= priority_km then c.distance end nulls last, c.created_at desc, c.id;
end;
$$;
revoke all on function public.sb_nearby_discovery(integer, integer, integer) from public;
grant execute on function public.sb_nearby_discovery(integer, integer, integer) to authenticated;

commit;
