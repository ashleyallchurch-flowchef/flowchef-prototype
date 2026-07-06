-- Run this once in the SQL Editor if you already ran supabase/schema.sql
-- in an earlier stage (schema.sql has been updated to include this for
-- anyone setting up fresh from here).
--
-- Why: "My week" (Stage 7) computes each team member's task assignments
-- on their own device, the same way the manager's Brigade plan does —
-- by matching this week's events against everyone's skills. That only
-- gives the same answer as the manager sees if a team member's login
-- can read the full team roster, not just their own row. This widens
-- profiles read access to any logged-in user, matching how the recipe
-- library and events are already readable by everyone. It does not
-- change who can edit anything — only managers can still create, edit
-- or delete a profile.

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select using (auth.uid() is not null);
