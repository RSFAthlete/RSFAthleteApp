import { INDIVIDUAL_PRICE, seatTiers } from './pricing';

// Ways to join RSF Athlete. Sample prices; Matt sets the real ones (see lib/pricing.ts).
// Individual: bought on the web (Stripe), optionally with a team code (discount + team share).
// Organization seats: a club or school buys a block and hands seats out with a team code or invites.
export const plans = [
  { id: 'individual' as const, name: 'Individual', price: `$${INDIVIDUAL_PRICE}`, per: 'one-time, full 8-week program', points: ['All 8 modules, videos and worksheets', 'Journal, RSF Bot and rewards', 'Parent view for athletes under 18', 'Have a team code? Save 10% and support your team'] },
  { id: 'team' as const, name: 'Team and organization seats', price: `from $${seatTiers[seatTiers.length - 1].price}`, per: 'per athlete, per season, 10 seat minimum', points: ['Everything in Individual for each athlete', 'Coaches Corner dashboard and roster', 'Hand out seats with a team code, see who joined', 'Volume pricing for clubs, schools and leagues'] },
];
