-- Team codes (a 20% batch discount for teams of 11+), individual orders, payouts (unused for now), and wholesale seat blocks.
-- NOT APPLIED YET: payments need a Stripe account first. Rows are written by server functions
-- (Stripe webhooks), never directly by the app, so signed-in users only get read access to their own rows.

-- A team's code: families get 20% off at checkout. share_pct stays 0 (no team payouts in the current pricing).
create table public.team_codes (
  code text primary key check (code ~ '^[A-Z0-9]{4,12}$'),
  team_id uuid references public.teams on delete cascade,
  coach_id uuid references public.profiles on delete set null,
  payee_name text not null,                     -- e.g. 'Lincoln HS Athletic Boosters' (never the coach personally)
  stripe_account_id text,                       -- the payee's Stripe Connect account, once onboarded
  discount_pct smallint not null default 20 check (discount_pct between 0 and 50),
  share_pct smallint not null default 0 check (share_pct between 0 and 50),
  min_athletes smallint not null default 11,      -- team codes are issued to teams of this many athletes or more
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- One purchase: an individual plan (maybe with a code) or a block of seats.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid references public.profiles on delete set null,
  kind text not null check (kind in ('individual', 'seats')),
  team_code text references public.team_codes,
  seats int check (seats is null or (seats >= 50 and seats % 50 = 0)),  -- wholesale comes in 50-seat blocks
  amount_cents int not null check (amount_cents >= 0),
  share_cents int not null default 0,          -- owed to the code's payee
  stripe_checkout_id text unique,
  status text not null default 'pending' check (status in ('pending', 'paid', 'refunded')),
  created_at timestamptz not null default now()
);

-- Monthly transfers of team shares to payees (Stripe Connect transfers).
create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  team_code text not null references public.team_codes,
  amount_cents int not null,
  period_start date not null,
  period_end date not null,
  stripe_transfer_id text unique,
  status text not null default 'scheduled' check (status in ('scheduled', 'paid', 'failed')),
  created_at timestamptz not null default now()
);

-- Seats an organization or coach bought, handed out with a team's join code.
create table public.seat_blocks (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams on delete cascade,
  order_id uuid references public.orders on delete set null,
  seats int not null check (seats > 0),
  season text not null,                         -- e.g. '2026-27'
  expires_at date,
  created_at timestamptz not null default now()
);

alter table public.team_codes enable row level security;
alter table public.orders enable row level security;
alter table public.payouts enable row level security;
alter table public.seat_blocks enable row level security;

-- Anyone signed in can look up an active code (to see the discount and team before buying).
create policy "read active codes" on public.team_codes for select using (active and auth.uid() is not null);
-- Buyers see their own orders.
create policy "own orders" on public.orders for select using (buyer_id = auth.uid());
-- Coaches see payouts for their own codes, and seat blocks for teams they coach.
create policy "coach payouts" on public.payouts for select
  using (exists (select 1 from team_codes c where c.code = payouts.team_code and c.coach_id = auth.uid()));
create policy "coach seat blocks" on public.seat_blocks for select
  using (exists (select 1 from team_members m where m.team_id = seat_blocks.team_id and m.user_id = auth.uid() and m.member_role = 'coach'));

grant select on public.team_codes, public.orders, public.payouts, public.seat_blocks to authenticated;
