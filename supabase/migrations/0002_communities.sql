-- Communities: every athlete and coach joins their community when they sign up.
-- Two spaces (Matt, 2026-12-18): RSF Athletes and RSF Coaches, so minors are not mixed with unknown adults.
-- Parents have no community.
-- Supersedes coach_posts for new posts; coach_posts stays for existing data.

alter type public.user_role add value if not exists 'parent';

create table public.communities (
  id text primary key,                       -- 'coach' or 'athlete'
  name text not null,
  moderated boolean not null default false   -- posts need approval before others see them
);

insert into public.communities (id, name, moderated) values
  ('coach', 'RSF Coaches', false),
  ('athlete', 'RSF Athletes', true);

create table public.community_members (
  community_id text not null references public.communities on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table public.community_posts (
  id bigint generated always as identity primary key,
  community_id text not null references public.communities on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  approved boolean not null default false,
  hidden boolean not null default false,
  parent_id bigint references public.community_posts on delete cascade,
  created_at timestamptz not null default now()
);

-- Auto-join: athletes join RSF Athletes; coaches and admins join RSF Coaches. Parents join none.
create or replace function public.join_role_community() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.role::text in ('athlete', 'coach', 'admin') then
    insert into community_members (community_id, user_id)
    values (case when new.role::text = 'athlete' then 'athlete' else 'coach' end, new.id)
    on conflict do nothing;
  end if;
  return new;
end $$;

create trigger profiles_join_community
  after insert or update of role on public.profiles
  for each row execute function public.join_role_community();

-- Backfill anyone who signed up before this migration.
insert into public.community_members (community_id, user_id)
select case when role::text = 'athlete' then 'athlete' else 'coach' end, id from public.profiles
where role::text in ('athlete', 'coach', 'admin')
on conflict do nothing;

create or replace function public.in_community(c text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from community_members where community_id = c and user_id = auth.uid());
$$;

alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.community_posts enable row level security;

create policy "members see their community" on public.communities for select using (public.in_community(id));
create policy "members see who joined" on public.community_members for select using (public.in_community(community_id));

-- Posts in a moderated community show once approved (by an admin, via the service role); authors always see their own.
create policy "members read posts" on public.community_posts for select using (
  public.in_community(community_id) and not hidden
  and (user_id = auth.uid() or approved or not (select moderated from public.communities where id = community_id))
);
create policy "members post" on public.community_posts for insert with check (
  public.in_community(community_id) and user_id = auth.uid() and approved = false and hidden = false
);
