-- Portfolio 2.0 for visitors: certificates, published blog posts and the
-- owner's section order are added to the read-only public portfolio.
--
-- Same rules as before: nothing is returned unless the owner switched
-- "public portfolio" on, only whitelisted profile fields are exposed, and
-- blog drafts (published = false) are never returned.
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
        'profile', (
          select jsonb_strip_nulls(jsonb_build_object(
            'name',           data -> 'name',
            'bio',            data -> 'bio',
            'profileImage',   data -> 'profileImage',
            'greeting',       data -> 'greeting',
            'role',           data -> 'role',
            'introText',      data -> 'introText',
            'outroText',      data -> 'outroText',
            'personalInfo',   data -> 'personalInfo',
            'aboutHeroImage', data -> 'aboutHeroImage',
            'github',         data -> 'github',
            'instagram',      data -> 'instagram',
            'facebook',       data -> 'facebook',
            'email',          data -> 'email',
            'cvUrl',          data -> 'cvUrl',
            'sectionOrder',   data -> 'sectionOrder',
            'hiddenSections', data -> 'hiddenSections'
          )) from owner
        ),
        'projects',     coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                  from documents where parent = 'users/' || owner_id || '/projects'), '[]'::jsonb),
        'skills',       coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                  from documents where parent = 'users/' || owner_id || '/skills'), '[]'::jsonb),
        'education',    coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                  from documents where parent = 'users/' || owner_id || '/education'), '[]'::jsonb),
        'experiences',  coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                  from documents where parent = 'users/' || owner_id || '/experiences'), '[]'::jsonb),
        'hobbies',      coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                  from documents where parent = 'users/' || owner_id || '/hobbies'), '[]'::jsonb),
        'certificates', coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                  from documents where parent = 'users/' || owner_id || '/certificates'), '[]'::jsonb),
        'blog',         coalesce((select jsonb_agg(jsonb_build_object('id', split_part(path, '/', 4), 'data', data))
                                  from documents
                                  where parent = 'users/' || owner_id || '/blog'
                                    and coalesce((data ->> 'published')::boolean, false)), '[]'::jsonb)
      )
    else null
  end;
$$;

revoke all on function public.public_portfolio(text) from public;
grant execute on function public.public_portfolio(text) to anon, authenticated;
