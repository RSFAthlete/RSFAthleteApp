// Points and levels for effort, not talent. Sample values; the real numbers are a program decision.
import { modules } from './data';

const levels = [0, 150, 350, 600, 900, 1250, 2000, 2750, 3500, 4500];

export function levelFor(xp: number) {
  let lvl = 1;
  levels.forEach((t, i) => xp >= t && (lvl = i + 1));
  const next = levels[lvl] ?? levels[levels.length - 1];
  return { level: lvl, next, pct: Math.min(100, Math.round(((xp - levels[lvl - 1]) / (next - levels[lvl - 1] || 1)) * 100)) };
}

export const earn = [
  { what: '30-second check-in', xp: 20 },
  { what: '10-minute workout', xp: 50 },
  { what: 'Use your cue at practice', xp: 10 },
  { what: 'Finish a module', xp: 250 },
  { what: 'Coach shoutout', xp: 100 },
];

// One badge per module, plus streak badges.
export const badges = (progress: Record<number, number>, streak: number) => [
  ...modules.map((m) => ({ id: `m${m.id}`, title: m.title, sub: `Module ${m.id}`, earned: (progress[m.id] ?? 0) >= 100 })),
  { id: 's7', title: '7-day streak', sub: 'Check-ins', earned: streak >= 7 },
  { id: 's30', title: '30-day streak', sub: 'Check-ins', earned: streak >= 30 },
];
