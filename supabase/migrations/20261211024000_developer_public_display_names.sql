create or replace view public.developer_leaderboard as
select p.username,
       count(g.id) as game_count,
       coalesce(nullif(trim(p.display_name), ''), p.username) as display_name
from public.profiles p
join public.games g on g.developer_id = p.id
  and g.status = 'published'
  and g.slug is not null
where p.role = 'developer'
  and (select auth.uid()) is not null
group by p.id, p.username, p.display_name;

create or replace function vornelix_private.published_game_developer(p_game_id uuid)
returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(trim(p.display_name), ''), p.username)
  from public.games g
  join public.profiles p on p.id = g.developer_id
  where g.id = p_game_id and g.status = 'published';
$$;
