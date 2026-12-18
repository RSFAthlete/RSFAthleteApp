// Pricing model (Matt's prices, 2026-12-18).
// 1) Full program, $239: an athlete or family buys on their own. With a team code they get a discount and their team earns a share.
// 2) Program only, $139 per athlete: a team or a parent buys the program.
// 3) Wholesale, $2,500 per 50-seat block ($50 a seat): clubs, schools and partner coaches. Partner coaches
//    (independent mental performance coaches) bundle seats into their own coaching and set their own price.
// Payments would run through Stripe on the web; team shares are paid out with Stripe Connect to the team or
// booster club (never to a coach personally). Nothing here charges money yet.

export const INDIVIDUAL_PRICE = 239; // full program, bought by an athlete or family
export const PROGRAM_ONLY_PRICE = 139; // per athlete, when a team or parent buys
export const BLOCK_SEATS = 50;
export const BLOCK_PRICE = 2500; // wholesale and partner coaches
export const SEAT_PRICE = BLOCK_PRICE / BLOCK_SEATS; // $50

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

// Cheapest way to cover n athletes: whole 50-seat blocks, plus $139 seats for the rest
// (or one more block once the extra seats would cost more than a block).
export function quote(n: number) {
  let blocks = Math.floor(n / BLOCK_SEATS);
  let single = n - blocks * BLOCK_SEATS;
  if (single * PROGRAM_ONLY_PRICE >= BLOCK_PRICE) {
    blocks += 1;
    single = 0;
  }
  return { blocks, single, seats: blocks * BLOCK_SEATS + single, total: blocks * BLOCK_PRICE + single * PROGRAM_ONLY_PRICE };
}

export const seatTiers = [
  { id: 'team', price: PROGRAM_ONLY_PRICE, label: 'Program only', unit: 'per athlete', who: 'A team or parent group, any size' },
  { id: 'block', price: BLOCK_PRICE, label: `Wholesale · ${BLOCK_SEATS} seats`, unit: `$${SEAT_PRICE} a seat`, who: 'Clubs, schools, leagues and partner coaches' },
];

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
