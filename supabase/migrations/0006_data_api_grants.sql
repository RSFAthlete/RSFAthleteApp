-- New Supabase projects don't grant table access to the API roles automatically.
-- Signed-in users get table privileges; Row Level Security still limits which rows they see.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
-- Keep role locked (see 0005).
revoke insert, update on public.profiles from authenticated;
grant update (full_name, sport, position, grad_year, birth_year) on public.profiles to authenticated;
