// Ways to buy RSF Athlete. Sample prices for the demo; Matt sets the real ones.
// Individual: in-app purchase on iOS/Android (Apple/Google rules for digital content), Stripe on web.
// Team seats: bought by the coach on the web (Stripe), handed out with a team code or email invites.
export const plans = [
  { id: 'individual' as const, name: 'Individual', price: '$49', per: 'one-time, full 8-week program', points: ['All 8 modules, videos and worksheets', 'Journal, RSF Bot and rewards', 'Parent view for athletes under 18'] },
  { id: 'team' as const, name: 'Team seats', price: '$29', per: 'per athlete, 10 seat minimum', points: ['Everything in Individual for each athlete', 'Coaches Corner dashboard and roster', 'Hand out seats with a team code, see who joined'] },
];
