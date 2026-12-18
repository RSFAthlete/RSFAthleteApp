// Pricing model (Matt, 2026-12-18). Athletes and parents only ever see $239.
// 1) Individuals: $239 for the full program.
// 2) Independent teams of 11 or more: families pay the same $239 with the team's code, and 20% ($47.80) goes back
//    to that team as a fundraiser once 11 athletes have joined.
// 3) Wholesale (facilities, organizations, independent coaches): $3,000 per 50 seats ($60 a seat). They charge
//    their athletes whatever they want, or include RSF in their own coaching. Their athletes join with a code.
// Payments would run through Stripe on the web; team shares are paid out with Stripe Connect to the team or
// booster club (never to a coach personally). Nothing here charges money yet.

export const INDIVIDUAL_PRICE = 239; // the only price an athlete or parent sees
export const TEAM_SHARE_PCT = 20; // of a family's $239, back to the team that shared its code
export const TEAM_MIN = 11; // the team share starts once this many athletes have joined with the code (counts all of them)
export const BLOCK_SEATS = 50;
export const BLOCK_PRICE = 3000; // wholesale, facilities and independent coaches
export const SEAT_PRICE = BLOCK_PRICE / BLOCK_SEATS; // $60

export type TeamCode = {
  code: string;
  team: string;
  coach: string;
  payee: string; // who receives the team share: the team account or booster club
  discountPct: number; // off the family's price (0: families pay the full $239)
  sharePct: number; // of what the family paid, to the payee
};

export const teamCodes: TeamCode[] = [
  { code: 'VSOC24', team: 'Varsity Soccer', coach: 'Coach Davis', payee: 'Lincoln HS Athletic Boosters', discountPct: 0, sharePct: TEAM_SHARE_PCT },
  { code: 'LHSBB', team: 'Lincoln HS Basketball', coach: 'Coach Reyes', payee: 'Lincoln HS Athletic Boosters', discountPct: 0, sharePct: TEAM_SHARE_PCT },
  { code: 'FCU12', team: 'FC United U12', coach: 'Coach Park', payee: 'FC United Club', discountPct: 0, sharePct: TEAM_SHARE_PCT },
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
};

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
