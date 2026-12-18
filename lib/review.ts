import { areas, fields, worksheets, type Entry, type EntryValue } from './worksheets';

// Year in Review: turns worksheet submissions and check-ins into a breakdown by mental performance area.
// Scores come from the athlete's own 30-second check-in ratings (1–5), shown as 0–100.

export type AreaScore = { id: string; name: string; blurb: string; score: number | null; delta: number | null; count: number };
export type Review = {
  year: number;
  entries: number;
  photos: number;
  checkInDays: number;
  bestStreak: number;
  modulesTouched: number;
  areas: AreaScore[];
  strongest?: AreaScore;
  growth?: AreaScore;
  months: number[]; // submissions per month, Jan..Dec
  words: { label: string; text: string }[]; // the athlete's own words, one per highlight
};

const toScore = (avg: number) => Math.round(((avg - 1) / 4) * 100);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

function bestStreak(days: string[]) {
  const set = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of set) {
    const t = Date.parse(`${d}T12:00:00`);
    run = prev !== null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return best;
}

const firstText = (v: EntryValue | undefined) => (typeof v === 'string' ? v.trim() : Array.isArray(v) ? String((v as unknown[]).find((x) => typeof x === 'string' && x.trim()) ?? '').trim() : '');

export function buildReview(all: Entry[], checkIns: string[], year = new Date().getFullYear()): Review {
  const entries = all.filter((e) => new Date(e.date).getFullYear() === year).sort((a, b) => a.date.localeCompare(b.date));
  const scored = areas.map((a) => {
    const es = entries.filter((e) => (a.modules as readonly number[]).includes(e.module));
    const rated = es.map((e) => avg(e.ratings.filter((r) => r > 0))).filter((x) => !Number.isNaN(x));
    const half = Math.floor(rated.length / 2);
    const delta = rated.length >= 4 ? toScore(avg(rated.slice(half))) - toScore(avg(rated.slice(0, half))) : null;
    return { id: a.id, name: a.name, blurb: a.blurb, score: rated.length ? toScore(avg(rated)) : null, delta, count: es.length };
  });
  const withScore = scored.filter((a) => a.score !== null);
  const strongest = [...withScore].sort((a, b) => (b.score ?? 0) - (a.score ?? 0))[0];
  const growth = [...scored].filter((a) => (a.delta ?? 0) > 0).sort((a, b) => (b.delta ?? 0) - (a.delta ?? 0))[0];

  const latest = (module: number, field: string) => {
    for (let i = entries.length - 1; i >= 0; i--) if (entries[i].module === module && firstText(entries[i].values[field])) return firstText(entries[i].values[field]);
    return '';
  };
  const words = [
    { label: 'Your Power Phrase', text: latest(8, 'phrase') },
    { label: 'Your big goal', text: latest(6, 'big') },
    { label: 'A great play you pictured', text: latest(5, 'great') },
    { label: "Why you're ready", text: latest(3, 'because') },
    { label: 'Your focus cue', text: latest(2, 'cue') },
    { label: 'A fix you found', text: latest(7, 'fix') },
  ].filter((w) => w.text);

  const days = checkIns.filter((d) => d.startsWith(String(year)));
  const months = Array.from({ length: 12 }, (_, m) => entries.filter((e) => new Date(e.date).getMonth() === m).length);
  return {
    year,
    entries: entries.length,
    photos: entries.filter((e) => e.source === 'photo').length,
    checkInDays: new Set(days).size,
    bestStreak: bestStreak(days),
    modulesTouched: new Set(entries.map((e) => e.module)).size,
    areas: scored,
    strongest,
    growth,
    months,
    words,
  };
}

// A short summary for the RSF Bot to write the athlete's year-in-review note.
export function reviewContext(r: Review, name: string) {
  const a = r.areas.filter((x) => x.score !== null).map((x) => `${x.name} ${x.score}${x.delta ? ` (${x.delta > 0 ? '+' : ''}${x.delta})` : ''}`).join(', ');
  return `Athlete: ${name}. Year ${r.year}. Worksheets submitted: ${r.entries}. Check-in days: ${r.checkInDays}, best streak ${r.bestStreak}. Area scores out of 100 (change from first half of year): ${a}. Strongest: ${r.strongest?.name ?? 'n/a'}. Most growth: ${r.growth?.name ?? 'n/a'}. Their own words: ${r.words.map((w) => `${w.label}: "${w.text}"`).join('; ')}.`;
}

// ---- Sample full year, for showing what the review looks like before a year of real entries exists ----

const SAMPLE_TEXT: Record<number, Record<string, string[]>> = {
  1: { happened: ['I missed a wide-open shot', 'Ref called a foul on me', 'I turned the ball over late'], felt: ['Mad at myself', 'Frustrated', 'Embarrassed'], better: ['Eyes on the rim', 'Hands up, feet moving', 'Look before I pass'], result: ['I hit the next one', 'I got a stop on the next play', 'We scored on the next trip'] },
  2: { cue: ['Eyes on the ball', 'Hands up', 'Follow through'] },
  3: { ready: ['I shot 100 free throws this week', 'I did my mental workout every day', 'I slept 9 hours'], because: ['I put in the reps all week', 'I practiced my first touch every day', 'I did the work, so I trust it'] },
  4: { feeling: ['Nervous before the penalty kick', 'Angry after a bad call', 'Rushed at the end of the half'], focus: ['My mind got quiet', 'I could see the play again', 'I slowed down'], played: ['I scored', 'I made the right pass', 'I stayed in the game'] },
  5: { great: ['My diving save against Central', 'The assist in the playoff game', 'My first varsity goal'], next: ['Talk on defense', 'Win my first touch', 'Sprint back on every turnover'], today: ['Sprint to every drill', 'Be first in line', 'Encourage a teammate'] },
  6: { big: ['Make the all-conference team'], daily1: ['50 first touches with my left foot'], daily2: ['Do my 3×30 mental workout'] },
  7: { mistake: ['I passed without looking', 'I stopped running after losing the ball', 'I argued with the ref'], lesson: ['Look first, then pass', 'The next play matters more', 'Arguing costs me focus'], fix: ['Check my shoulder before I get the ball', 'Sprint to win it back', 'Reset. Next action.'] },
  8: { phrase: ['I am calm, tough and ready. I outwork everyone.'] },
};

export function sampleYear(year = new Date().getFullYear()): { entries: Entry[]; checkIns: string[] } {
  let seed = 7;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const entries: Entry[] = [];
  const checkIns: string[] = [];
  const end = new Date() < new Date(year, 11, 31) ? new Date() : new Date(year, 11, 31);
  for (let d = new Date(year, 0, 8); d <= end; d.setDate(d.getDate() + 1)) {
    const progress = d.getMonth() / 11; // 0 → 1 across the year
    if (rand() < 0.55 + progress * 0.3) checkIns.push(d.toISOString().slice(0, 10));
    if (rand() < 0.2) {
      const module = 1 + Math.floor(rand() * 8);
      const values: Record<string, EntryValue> = {};
      for (const f of fields[module]) {
        const pool = SAMPLE_TEXT[module][f.id] ?? [''];
        if (f.kind === 'list') values[f.id] = Array.from({ length: f.n }, (_, i) => pool[(i + Math.floor(rand() * 3)) % pool.length]);
        else if (f.kind === 'count') values[f.id] = Math.round((module === 2 ? 25 : 8) + rand() * (module === 2 ? 30 : 10) * (0.6 + progress));
        else if (f.kind === 'days') values[f.id] = Array.from({ length: 7 }, () => rand() < 0.5 + progress * 0.4);
        else values[f.id] = pool[Math.floor(rand() * pool.length)];
      }
      const base = 2.2 + progress * 2.2;
      const ratings = worksheets[module].checkIn.map(() => Math.max(1, Math.min(5, Math.round(base + (rand() - 0.5) * 1.6))));
      entries.push({ id: `s${entries.length}`, module, date: new Date(d).toISOString(), values, ratings, source: rand() < 0.35 ? 'photo' : 'typed' });
    }
  }
  return { entries, checkIns };
}
