-- Execute with two JWT subjects on an isolated target.
select set_config('request.jwt.claim.sub', 'workspace-user-a', true);
select count(*) as workspace_a_visible_rows from public.characters;
select set_config('request.jwt.claim.sub', 'workspace-user-b', true);
select count(*) as workspace_b_visible_rows from public.characters;
-- The harness must assert that a user cannot read or mutate the other workspace.
