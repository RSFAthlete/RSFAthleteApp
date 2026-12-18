import { BLOCK_PRICE, BLOCK_SEATS, INDIVIDUAL_PRICE, SEAT_PRICE, TEAM_DISCOUNT_PCT, TEAM_MIN } from './pricing';

// Ways to join RSF Athlete (prices in lib/pricing.ts).
// Individual: bought on the web (Stripe), optionally with a team code (discount + team share).
// Organization seats: a club or school buys a block and hands seats out with a team code or invites.
export const plans = [
  { id: 'individual' as const, name: 'Full program', price: `$${INDIVIDUAL_PRICE}`, per: 'one-time, for an athlete or family', points: ['All 8 modules, videos and worksheets', 'Journal, RSF Bot and rewards', 'Parent view for athletes under 18', `Team of ${TEAM_MIN} or more? ${TEAM_DISCOUNT_PCT}% off with your team code`] },
  // Wholesale is shown to coaches only: athletes and parents only ever see the individual price.
  { id: 'team' as const, name: 'Wholesale seats', price: `$${BLOCK_PRICE.toLocaleString('en-US')}`, per: `${BLOCK_SEATS} seats, $${SEAT_PRICE} each. For facilities, clubs and independent coaches`, points: ['Everything in the full program for each athlete', 'Coaches Corner dashboard and roster', 'One seat pool across all your teams, each with its own code', 'Charge what you want, or include it in your coaching'] },
];
