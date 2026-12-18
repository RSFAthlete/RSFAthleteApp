// Pricing model (sample numbers; Matt sets the real ones).
// 1) Individual: a family buys the program. With a team code they get a discount and their team earns a share.
// 2) Organization seats: a club, school or league buys a block of seats at a volume price and hands them out.
// Payments would run through Stripe on the web; team shares are paid out with Stripe Connect to the team or
// booster club (never to a coach personally). Nothing here charges money yet.

export const INDIVIDUAL_PRICE = 49;

export type TeamCode = {
  code: string;
  team: string;
  coach: string;
  payee: string; // who receives the team share: the team account or booster club
  discountPct: number; // off the family's price
  sharePct: number; // of what the family paid, to the payee
};

export const teamCodes: TeamCode[] = [
  { code: 'VSOC24', team: 'Varsity Soccer', coach: 'Coach Davis', payee: 'Lincoln HS Athletic Boosters', discountPct: 10, sharePct: 20 },
  { code: 'LHSBB', team: 'Lincoln HS Basketball', coach: 'Coach Reyes', payee: 'Lincoln HS Athletic Boosters', discountPct: 10, sharePct: 20 },
  { code: 'FCU12', team: 'FC United U12', coach: 'Coach Park', payee: 'FC United Club', discountPct: 10, sharePct: 20 },
];

export const findCode = (c: string) => teamCodes.find((t) => t.code === c.trim().toUpperCase().replace(/^RSF-/, ''));

export const priceWithCode = (t: TeamCode) => Math.round(INDIVIDUAL_PRICE * (1 - t.discountPct / 100) * 100) / 100;
export const shareOf = (t: TeamCode) => Math.round(priceWithCode(t) * (t.sharePct / 100) * 100) / 100;

// Volume pricing for organizations (per athlete seat, per season).
export const seatTiers = [
  { min: 10, max: 24, price: 29, label: '10–24 seats', who: 'A single team' },
  { min: 25, max: 99, price: 24, label: '25–99 seats', who: 'A club or high school program' },
  { min: 100, max: Infinity, price: 19, label: '100+ seats', who: 'A league, district or academy' },
];
export const tierFor = (n: number) => seatTiers.find((t) => n >= t.min && n <= t.max) ?? seatTiers[0];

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

export const money = (n: number) => `$${n.toFixed(2).replace(/\.00$/, '')}`;
