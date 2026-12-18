-- Create the profile row when someone signs up, from the details the app sends with sign-up
-- (full_name, role). Role is limited to athlete, coach or parent: admin is never self-assigned.
-- The profile insert also fires the community auto-join trigger from 0002.

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  r text := coalesce(new.raw_user_meta_data ->> 'role', 'athlete');
begin
  if r not in ('athlete', 'coach', 'parent') then r := 'athlete'; end if;
  insert into public.profiles (id, full_name, role, birth_year)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    r::public.user_role,
    nullif(new.raw_user_meta_data ->> 'birth_year', '')::int
  )
  on conflict (id) do nothing;
  return new;
end $$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- People can edit their own profile details, but not their role (it decides what they can see).
revoke insert, update on public.profiles from anon, authenticated;
grant update (full_name, sport, position, grad_year, birth_year) on public.profiles to authenticated;
