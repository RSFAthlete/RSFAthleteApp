import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import { modules } from './data';
import { saveProgressRemote, signOutReal } from './backend';
import { saveEntryRemote } from './entries';
import type { Entry } from './worksheets';

export type Role = 'athlete' | 'coach' | 'parent';
export type Workout = { date: string; type: string; detail: string; minutes: number };
export type ChatMsg = { from: string; text: string; mine?: boolean };
export type BotMsg = { role: 'user' | 'assistant'; content: string };
export type CoachPost = { author: string; text: string; replies: number; pending?: boolean };

type State = {
  signedIn: boolean;
  name: string;
  role: Role;
  progress: Record<number, number>; // module id -> percent complete
  workouts: Workout[];
  teamChat: ChatMsg[];
  community: Record<'athlete' | 'coach', CoachPost[]>; // two communities, joined automatically at sign-up
  bot: Record<Role, BotMsg[]>;
  checkIns: string[]; // dates (YYYY-MM-DD) the athlete did their 30-second check-in
  myDay: { date: string; done: string[] }; // today's My Day tasks that are done
  xp: number;
  journal: Record<string, string>; // date (YYYY-MM-DD) -> entry
  answers: Record<number, string>; // module id -> worksheet answer
  cart: Record<string, number>; // store product id -> quantity
  plan: 'none' | 'individual' | 'team'; // how this account has access
  partner: boolean; // coach account is an RSF partner coach (independent coach with clients, not a team)
  minor: boolean; // athletes under 18 get a linked parent view
  parentEmail: string;
  introWatched: boolean; // watched the Introduction video (it then moves from Home to Modules)
  entries: Entry[]; // submitted worksheets (typed or from a photo), newest first
};

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Sample check-in history: most days over the last five weeks, with a current 9-day streak.
const sampleCheckIns = () => {
  const out: string[] = [];
  const missed = [10, 13, 17, 18, 24, 27, 31];
  for (let i = 1; i <= 34; i++) {
    if (missed.includes(i)) continue;
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(dayKey(d));
  }
  return out;
};

// Sample starting state for the demo. Supabase becomes the source of truth later.
const initial: State = {
  signedIn: false,
  name: '',
  role: 'athlete',
  progress: { 1: 100, 2: 100, 3: 60 },
  workouts: [
    { date: 'Nov 25', type: 'RSF 10-Minute', detail: 'Bodyweight workout', minutes: 10 },
    { date: 'Nov 24', type: 'RSF 10-Minute', detail: 'Bodyweight workout', minutes: 10 },
  ],
  teamChat: [
    { from: 'Coach Davis', text: 'Great work today. Film review at 3 before practice tomorrow.' },
    { from: 'Maya', text: 'Can someone share the Module 3 worksheet?' },
    { from: 'You', text: 'Posted it in Files', mine: true },
  ],
  community: {
    coach: [
      { author: 'Coach Rivera · Ohio', text: 'How are you running the 60 Second Comeback session with freshmen?', replies: 12 },
      { author: 'Coach Lee · Texas', text: 'Sharing our weekly check-in template that pairs with the Mental Workout module.', replies: 8 },
    ],
    athlete: [
      { author: 'RSF Athlete', text: 'Welcome to the RSF Athletes community. Share one win from this week. Posts are checked before they show.', replies: 41 },
      { author: 'Sam · Varsity Soccer', text: 'Used my breath before a penalty kick and scored. Game Speed Breath works.', replies: 9 },
    ],
  },
  bot: { athlete: [], coach: [], parent: [] },
  checkIns: sampleCheckIns(),
  myDay: { date: '', done: [] },
  xp: 1360,
  journal: {},
  answers: {},
  cart: {},
  plan: 'team',
  partner: false,
  minor: true,
  parentEmail: '',
  introWatched: false,
  entries: [],
};

const KEY = 'rsf-state-v7';

type Ctx = State & {
  setRole: (r: Role) => void;
  signIn: (role: Role, name: string, extra?: Partial<Pick<State, 'minor' | 'parentEmail' | 'plan' | 'partner'>>) => void;
  setJournal: (date: string, text: string) => void;
  setAnswer: (id: number, text: string) => void;
  addToCart: (id: string, n?: number) => void;
  setPlan: (plan: State['plan']) => void;
  setPartner: (v: boolean) => void;
  setIntroWatched: (v: boolean) => void;
  addEntry: (e: Omit<Entry, 'id' | 'date'>) => Entry;
  signOut: () => void;
  hydrate: (s: Partial<State>) => void; // replace parts of the state, e.g. with a real account's saved data
  setProgress: (id: number, pct: number) => void;
  addWorkout: (w: Workout) => void;
  sendTeamMessage: (text: string) => void;
  addPost: (text: string) => void;
  setBot: (r: Role, msgs: BotMsg[]) => void;
  toggleTask: (id: string, xp: number) => void;
  todayDone: string[];
  streak: number;
  overallPct: number;
  doneCount: number;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && set({ ...initial, ...JSON.parse(raw) }))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, [s, loaded]);

  const value = useMemo<Ctx>(() => {
    const total = modules.reduce((a, m) => a + (s.progress[m.id] ?? 0), 0);
    const todayDone = s.myDay.date === dayKey() ? s.myDay.done : [];
    // Days in a row with a check-in, counting back from today (or yesterday if today isn't done yet).
    let streak = 0;
    const d = new Date();
    if (!s.checkIns.includes(dayKey(d))) d.setDate(d.getDate() - 1);
    while (s.checkIns.includes(dayKey(d))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return {
      ...s,
      overallPct: Math.round(total / modules.length),
      doneCount: modules.filter((m) => (s.progress[m.id] ?? 0) >= 100).length,
      setRole: (role) => set((p) => ({ ...p, role, name: role === p.role ? p.name : '' })),
      signIn: (role, name, extra) => set((p) => ({ ...p, partner: false, ...extra, role, name, signedIn: true })),
      setJournal: (date, text) => set((p) => ({ ...p, journal: { ...p.journal, [date]: text } })),
      setAnswer: (id, text) => set((p) => ({ ...p, answers: { ...p.answers, [id]: text } })),
      addToCart: (id, n = 1) =>
        set((p) => {
          const q = Math.max(0, (p.cart[id] ?? 0) + n);
          const cart = { ...p.cart, [id]: q };
          if (!q) delete cart[id];
          return { ...p, cart };
        }),
      setPlan: (plan) => set((p) => ({ ...p, plan })),
      setPartner: (partner) => set((p) => ({ ...p, partner })),
      setIntroWatched: (introWatched) => set((p) => ({ ...p, introWatched })),
      addEntry: (e) => {
        const entry: Entry = { ...e, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, date: new Date().toISOString() };
        set((p) => ({ ...p, entries: [entry, ...p.entries], xp: p.xp + 50 }));
        saveEntryRemote(entry);
        return entry;
      },
      signOut: () => {
        signOutReal();
        set((p) => ({ ...p, signedIn: false }));
      },
      hydrate: (next) => set((p) => ({ ...p, ...next })),
      setProgress: (id, pct) => {
        saveProgressRemote(id, pct);
        set((p) => ({ ...p, progress: { ...p.progress, [id]: pct } }));
      },
      addWorkout: (w) => set((p) => ({ ...p, workouts: [w, ...p.workouts] })),
      sendTeamMessage: (text) => set((p) => ({ ...p, teamChat: [...p.teamChat, { from: 'You', text, mine: true }] })),
      addPost: (text) =>
        set((p) => {
          if (p.role === 'parent') return p;
          const c = p.role;
          return { ...p, community: { ...p.community, [c]: [{ author: `You · ${p.name || 'Me'}`, text, replies: 0, pending: c === 'athlete' }, ...p.community[c]] } };
        }),
      setBot: (r, msgs) => set((p) => ({ ...p, bot: { ...p.bot, [r]: msgs } })),
      todayDone,
      streak,
      // Ticking the check-in task also records today's check-in.
      toggleTask: (id, xp) =>
        set((p) => {
          const today = dayKey();
          const done = p.myDay.date === today ? p.myDay.done : [];
          const on = !done.includes(id);
          const checkIns = id === 'checkin' ? (on ? [...p.checkIns, today] : p.checkIns.filter((d) => d !== today)) : p.checkIns;
          return { ...p, checkIns, xp: p.xp + (on ? xp : -xp), myDay: { date: today, done: on ? [...done, id] : done.filter((x) => x !== id) } };
        }),
    };
  }, [s]);

  // Wait for saved state so a signed-in user isn't bounced to the sign-in screen.
  if (!loaded) return null;
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
