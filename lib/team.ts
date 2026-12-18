// Sample roster for the coach dashboard. Replaced by a Supabase query on
// team_members + module_progress + workouts (RLS lets a coach read only their own athletes).

export type Athlete = {
  id: string;
  name: string;
  position: string;
  grad: number;
  progress: number[]; // percent complete for modules 1-8
  workoutsThisWeek: number;
  daysSinceActive: number;
  checkIns: number; // days this week the athlete did their 30-second check-in (of 7)
  lastCheckIn?: string; // most recent 30-second check-in, in the athlete's words
};

export const team = { name: 'Varsity Soccer', size: 24, week: 3, goal: '85% by Sunday', reward: 'Pizza night' };

export const roster: Athlete[] = [
  { id: 'jm', checkIns: 6, name: 'Jordan Miles', position: 'Midfielder', grad: 2027, progress: [100, 100, 60, 0, 0, 0, 0, 0], workoutsThisWeek: 3, daysSinceActive: 0, lastCheckIn: 'I let the mistake go fast.' },
  { id: 'mr', checkIns: 7, name: 'Maya Rivera', position: 'Forward', grad: 2026, progress: [100, 100, 100, 100, 100, 100, 0, 0], workoutsThisWeek: 4, daysSinceActive: 1, lastCheckIn: 'I used my breath when I got nervous.' },
  { id: 'ct', checkIns: 2, name: 'Chris Thompson', position: 'Defender', grad: 2027, progress: [100, 100, 0, 0, 0, 0, 0, 0], workoutsThisWeek: 1, daysSinceActive: 6 },
  { id: 'ak', checkIns: 0, name: 'Ava Kim', position: 'Goalkeeper', grad: 2028, progress: [100, 0, 0, 0, 0, 0, 0, 0], workoutsThisWeek: 0, daysSinceActive: 9 },
  { id: 'dl', checkIns: 5, name: 'Diego Lopez', position: 'Midfielder', grad: 2026, progress: [100, 100, 100, 100, 50, 0, 0, 0], workoutsThisWeek: 2, daysSinceActive: 2, lastCheckIn: 'I trusted my practice.' },
  { id: 'sb', checkIns: 7, name: 'Sam Brooks', position: 'Forward', grad: 2027, progress: [100, 100, 100, 100, 100, 100, 100, 100], workoutsThisWeek: 5, daysSinceActive: 0, lastCheckIn: 'I talked to myself like a teammate.' },
  { id: 'np', checkIns: 4, name: 'Nia Patel', position: 'Defender', grad: 2028, progress: [100, 100, 100, 30, 0, 0, 0, 0], workoutsThisWeek: 2, daysSinceActive: 3 },
  { id: 'lw', checkIns: 0, name: 'Leo Walsh', position: 'Midfielder', grad: 2026, progress: [60, 0, 0, 0, 0, 0, 0, 0], workoutsThisWeek: 0, daysSinceActive: 12 },
];

export const overall = (a: Athlete) => Math.round(a.progress.reduce((s, p) => s + p, 0) / a.progress.length);
export const modulesDone = (a: Athlete) => a.progress.filter((p) => p >= 100).length;
export const currentModule = (a: Athlete) => Math.min(8, a.progress.findIndex((p) => p < 100) + 1 || 8);

// An athlete needs a check-in if they've been away 5+ days or did no workouts this week.
export const needsCheckIn = (a: Athlete) => a.daysSinceActive >= 5 || a.workoutsThisWeek === 0;

export const lastActiveLabel = (d: number) => (d === 0 ? 'Active today' : d === 1 ? 'Active yesterday' : `Active ${d} days ago`);

export const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

// Team effort: share of possible check-ins done this week (effort, not talent).
export const teamEffort = () => Math.round((roster.reduce((s, a) => s + a.checkIns, 0) / (roster.length * 7)) * 100);
export const finishedModule = (m: number) => roster.filter((a) => a.progress[m - 1] >= 100).length;

// Status line for the roster, worst first.
export const status = (a: Athlete, week = team.week) => {
  const pct = a.progress[week - 1];
  if (needsCheckIn(a)) return { text: `Module ${String(week).padStart(2, '0')} ${pct ? `${pct}%` : 'not started'} · away ${a.daysSinceActive} days`, alert: true };
  if (pct >= 100) return { text: `Done · ${a.checkIns}-day check-in streak`, alert: false };
  return { text: `In progress · ${pct}%`, alert: false };
};
export const byNeed = (a: Athlete, b: Athlete) => Number(needsCheckIn(b)) - Number(needsCheckIn(a)) || overall(a) - overall(b);

// Coach guidebook: when to say each module's cue, and what to avoid. Draft wording, to check against the Coaches Toolkit.
export const coachNotes: Record<number, { when: string; avoid: string }> = {
  1: { when: 'Right after a visible mistake.', avoid: 'Re-explaining the mistake. Keep it fast.' },
  2: { when: 'Before a rep, when eyes or minds drift.', avoid: 'Giving three things to think about.' },
  3: { when: 'Before games and big moments.', avoid: 'Hype talk. Point to the work they did.' },
  4: { when: 'When you see tight shoulders or rushing.', avoid: '"Calm down." Show the breath instead.' },
  5: { when: 'End of practice, before they head home.', avoid: 'Skipping it when practice runs long.' },
  6: { when: 'Before a drill or a game plan talk.', avoid: 'Talking only about the score or the win.' },
  7: { when: 'After film or a tough game.', avoid: 'A long list of fixes. Pick one.' },
  8: { when: 'When you hear negative self-talk.', avoid: 'Arguing with it. Ask for their Power Phrase.' },
};

// Team seats a coach bought and hands out. Sample data; production uses Stripe (web checkout) + a seats table.
export type Seat = { name: string; email: string; status: 'Active' | 'Invited' | 'Open'; lastActive?: number };
export const teamCode = 'RSF-VSOC-24';
export const seatTotal = 25;
export const seats: Seat[] = [
  ...roster.map((a) => ({ name: a.name, email: `${a.name.split(' ')[0].toLowerCase()}@school.org`, status: 'Active' as const, lastActive: a.daysSinceActive })),
  { name: 'Riley Chen', email: 'riley@school.org', status: 'Invited' },
  { name: 'Jamal Ortiz', email: 'jamal@school.org', status: 'Invited' },
  { name: 'Emma Hart', email: 'emma@school.org', status: 'Invited' },
];
