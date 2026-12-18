import { BLOCK_PRICE, BLOCK_SEATS, INDIVIDUAL_PRICE, PROGRAM_ONLY_PRICE } from './pricing';

// Ways to join RSF Athlete (prices in lib/pricing.ts).
// Individual: bought on the web (Stripe), optionally with a team code (discount + team share).
// Organization seats: a club or school buys a block and hands seats out with a team code or invites.
export const plans = [
  { id: 'individual' as const, name: 'Full program', price: `$${INDIVIDUAL_PRICE}`, per: 'one-time, for an athlete or family', points: ['All 8 modules, videos and worksheets', 'Journal, RSF Bot and rewards', 'Parent view for athletes under 18', 'Have a team code? Save 10% and support your team'] },
  { id: 'team' as const, name: 'Program only, for teams and parents', price: `$${PROGRAM_ONLY_PRICE}`, per: 'per athlete, bought by a team or parent', points: ['All 8 modules, videos and worksheets for each athlete', 'Coaches Corner dashboard and roster', 'Hand out seats with a team code, see who joined', `Clubs and schools: ${BLOCK_SEATS} seats for $${BLOCK_PRICE.toLocaleString('en-US')}`] },
];
