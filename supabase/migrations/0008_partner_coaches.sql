-- Partner coaches: independent mental performance coaches who buy 50-seat blocks wholesale and
-- include RSF in their own paid coaching. They join through an application, the RSF Certified Coach
-- training and a partner agreement. RSF staff approve them; a coach can never certify themselves.
-- NOT APPLIED YET (needs 0007 and payments first).

-- Where a coach stands in the partner program. Only staff (service role) change it.
alter table public.profiles
  add column partner_status text not null default 'none'
  check (partner_status in ('none', 'applied', 'certified', 'paused'));

create table public.partner_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  business_name text not null check (length(business_name) between 2 and 120),
  website text,
  background text not null check (length(background) <= 2000),   -- credentials and who they coach
  clients_per_year int check (clients_per_year is null or clients_per_year >= 0),
  status text not null default 'applied' check (status in ('applied', 'approved', 'declined')),
  training_done_at timestamptz,          -- finished the RSF Certified Coach training
  agreement_signed_at timestamptz,       -- signed the partner agreement
  created_at timestamptz not null default now(),
  unique (user_id)
);

alter table public.partner_applications enable row level security;

-- A coach can apply once and read their own application. Status and dates are set by staff.
create policy "partner apps: read own" on public.partner_applications
  for select to authenticated using (user_id = (select auth.uid()));
create policy "partner apps: apply as self" on public.partner_applications
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and status = 'applied' and training_done_at is null and agreement_signed_at is null
    and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'coach')
  );

grant select on public.partner_applications to authenticated;
grant insert (user_id, business_name, website, background, clients_per_year) on public.partner_applications to authenticated;

-- Wholesale blocks a partner buys are seat_blocks rows (0007) with 50 seats; their clients join with the block's code.
