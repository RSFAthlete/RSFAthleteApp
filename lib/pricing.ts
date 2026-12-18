// Pricing model (Matt, 2026-12-18). Athletes and parents see $239, or $191.20 with a team code.
// 1) Individuals: $239 for the full program.
// 2) Independent teams of 11 or more: a batch discount. Each family enters the team code at checkout and pays
//    20% off ($191.20). No money goes back to the team or coach.
// 3) Wholesale (facilities, organizations, independent coaches): $3,000 per 50 seats ($60 a seat). They charge
//    their athletes whatever they want, or include RSF in their own coaching. Their athletes join with a code.
// Payments would run through Stripe on the web. Nothing here charges money yet.

export const INDIVIDUAL_PRICE = 239; // the only price an athlete or parent sees
export const TEAM_DISCOUNT_PCT = 20; // off $239 at checkout with a team code
export const TEAM_MIN = 11; // team codes are for teams of 11 or more athletes
export const BLOCK_SEATS = 50;
export const BLOCK_PRICE = 3000; // wholesale, facilities and independent coaches
export const SEAT_PRICE = BLOCK_PRICE / BLOCK_SEATS; // $60

export type TeamCode = {
  code: string;
  team: string;
  coach: string;
  payee: string; // who receives the team share: the team account or booster club
  discountPct: number; // off the family's price at checkout
  sharePct: number; // of what the family paid, to the payee (0: no team payouts in the current model)
};

export const teamCodes: TeamCode[] = [
  { code: 'VSOC24', team: 'Varsity Soccer', coach: 'Coach Davis', payee: 'Lincoln HS Athletic Boosters', discountPct: TEAM_DISCOUNT_PCT, sharePct: 0 },
  { code: 'LHSBB', team: 'Lincoln HS Basketball', coach: 'Coach Reyes', payee: 'Lincoln HS Athletic Boosters', discountPct: TEAM_DISCOUNT_PCT, sharePct: 0 },
  { code: 'FCU12', team: 'FC United U12', coach: 'Coach Park', payee: 'FC United Club', discountPct: TEAM_DISCOUNT_PCT, sharePct: 0 },
];

export const findCode = (c: string) => teamCodes.find((t) => t.code === c.trim().toUpperCase().replace(/^RSF-?/, '').replace(/[^A-Z0-9]/g, ''));

export const priceWithCode = (t: TeamCode) => Math.round(INDIVIDUAL_PRICE * (1 - t.discountPct / 100) * 100) / 100;
export const shareOf = (t: TeamCode) => Math.round(priceWithCode(t) * (t.sharePct / 100) * 100) / 100;

// Wholesale comes in whole 50-seat blocks.
export function quote(n: number) {
  const blocks = Math.max(1, Math.ceil(n / BLOCK_SEATS));
  return { blocks, seats: blocks * BLOCK_SEATS, total: blocks * BLOCK_PRICE };
}

// Partner coach (sample): an independent mental performance coach who resells RSF inside their own program.
export const partner = {
  business: 'Rivera Performance',
  coach: 'Alex Rivera',
  certified: true,
  seatsBought: 50,
  seatsUsed: 31,
  clientPrice: 399, // what the partner charges for their own 8-week program with RSF included
  // Teams the partner has enrolled; all share one seat pool.
  // done: average module completion %, active: athletes who checked in this week.
  teams: [
    { name: 'Westside FC U14', sport: 'Soccer', code: 'RIV-WFC', athletes: 14, done: 62, active: 11 },
    { name: 'Lakeview 16U Volleyball', sport: 'Volleyball', code: 'RIV-LKV', athletes: 11, done: 38, active: 6 },
    { name: 'Private clients', sport: 'Mixed', code: 'RIV-PVT', athletes: 6, done: 81, active: 5 },
  ],
  // Seat blocks bought. A seat is locked to one athlete account once claimed, and blocks expire after 12 months.
  blocks: [{ bought: '2026-09-02', seats: 50, expires: '2027-09-02' }],
};

export const LOW_SEATS = 10; // warn the partner when this many or fewer seats are left

// Rough forecast of when a partner runs out of seats, from how fast seats were claimed since the first block.
export function seatForecast(used: number, total: number, since: string, now = new Date()) {
  const months = Math.max(0.5, (now.getTime() - new Date(`${since}T12:00:00`).getTime()) / (30.4 * 86400000));
  const perMonth = used / months;
  const left = total - used;
  if (perMonth <= 0) return { perMonth: 0, left, outBy: null as Date | null };
  const outBy = new Date(now.getTime() + (left / perMonth) * 30.4 * 86400000);
  return { perMonth, left, outBy };
}

// Sample fundraiser activity for the demo coach (Varsity Soccer, code VSOC24).
export const sampleSales = [
  { family: 'Rivera family', athlete: 'Maya R.', date: '2026-12-15' },
  { family: 'Brooks family', athlete: 'Sam B.', date: '2026-12-14' },
  { family: 'Lopez family', athlete: 'Diego L.', date: '2026-12-12' },
  { family: 'Patel family', athlete: 'Nia P.', date: '2026-12-10' },
  { family: 'Thompson family', athlete: 'Chris T.', date: '2026-12-08' },
  { family: 'Nguyen family', athlete: 'Ava N.', date: '2026-12-05' },
  { family: 'Garcia family', athlete: 'Leo G.', date: '2026-12-03' },
  { family: 'Kim family', athlete: 'Grace K.', date: '2026-11-30' },
  { family: 'Okafor family', athlete: 'Tobi O.', date: '2026-11-28' },
  { family: 'Smith family', athlete: 'Owen S.', date: '2026-11-25' },
  { family: 'Martin family', athlete: 'Ella M.', date: '2026-11-22' },
  { family: 'Wright family', athlete: 'Jack W.', date: '2026-11-20' },
];

export const money = (n: number) => {
  const cents = Math.round(n * 100) % 100 !== 0;
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 })}`;
};
