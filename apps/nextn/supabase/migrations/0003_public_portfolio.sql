-- Public, read-only portfolio.
--
-- Visitors (not logged in) can read ONLY the portfolio sections of ONE user,
-- and only after that user has switched "public portfolio" on in the app
-- (users/<id>.data.portfolioPublic = true). Nothing else in `documents`
-- (vocabulary, finance, todo, progress, …) becomes readable.
--
-- Run once in Supabase → SQL Editor. Safe to run again.

create or replace function public.public_portfolio(owner_id text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with owner as (
    select data from documents where path = 'users/' || owner_id
  )
  select case
    when coalesce((select (data ->> 'portfolioPublic')::boolean from owner), false) then
      jsonb_build_object(
        -- Whitelisted profile fields only
        'profile', (
          select jsonb_strip_nulls(jsonb_build_object(
            'name',          data -> 'name',
            'bio',           data -> 'bio',
            'profileImage',  data -> 'profileImage',
            'greeting',      data -> 'greeting',
            'role',          data -> 'role',
            'introText',     data -> 'introText',
            'outroText',     data -> 'outroText',
            'personalInfo',  data -> 'personalInfo',
            'aboutHeroImage',data -> 'aboutHeroImage',
            'github',        data -> 'github',
            'instagram',     data -> 'instagram',
            'facebook',      data -> 'facebook',
            'email',         data -> 'email',
            'cvUrl',         data -> 'cvUrl'
          )) from owner
        ),
        'projects',    coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                 from documents where parent = 'users/' || owner_id || '/projects'), '[]'::jsonb),
        'skills',      coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                 from documents where parent = 'users/' || owner_id || '/skills'), '[]'::jsonb),
        'education',   coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                 from documents where parent = 'users/' || owner_id || '/education'), '[]'::jsonb),
        'experiences', coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                 from documents where parent = 'users/' || owner_id || '/experiences'), '[]'::jsonb),
        'hobbies',     coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                 from documents where parent = 'users/' || owner_id || '/hobbies'), '[]'::jsonb)
      )
    else null
  end;
$$;

revoke all on function public.public_portfolio(text) from public;
grant execute on function public.public_portfolio(text) to anon, authenticated;
