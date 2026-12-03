-- Run on an isolated target after migrations. The harness must assert these statements.
select to_regclass('public.workspaces') is not null as workspaces_exist;
select to_regclass('public.characters') is not null as characters_exist;
select exists (select 1 from pg_indexes where indexname = 'characters_workspace_slug_uq') as character_slug_is_unique;
select exists (select 1 from pg_class where relname = 'characters' and relrowsecurity) as characters_have_rls;
