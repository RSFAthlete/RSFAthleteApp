import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config';
import type { Role } from './store';
import { supabase } from './supabase';
import type { Entry } from './worksheets';

// Real accounts and saved data (Supabase). Every call is a no-op in demo mode.

export type Profile = { id: string; full_name: string; role: Role };

export async function getProfile(): Promise<Profile | null> {
  if (!supabase) return null;
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const { data } = await supabase.from('profiles').select('id, full_name, role').eq('id', u.user.id).maybeSingle();
  return (data as Profile) ?? null;
}

export async function signUpReal(email: string, password: string, meta: { full_name: string; role: Role; birth_year?: number; parent_email?: string; coach_kind?: 'partner' }) {
  if (!supabase) throw new Error('Accounts are not available in the demo.');
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: meta } });
  if (error) throw new Error(error.message);
  return { needsConfirm: !data.session };
}

export async function signInReal(email: string, password: string): Promise<Profile> {
  if (!supabase) throw new Error('Accounts are not available in the demo.');
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(error.message === 'Invalid login credentials' ? 'That email and password do not match.' : error.message);
  // The profile row is made by a database trigger at sign-up; give it a moment on first sign-in.
  for (let i = 0; i < 3; i++) {
    const p = await getProfile();
    if (p) return p;
    await new Promise((r) => setTimeout(r, 600));
  }
  throw new Error('Your account is set up, but your profile is missing. Contact support.');
}

export async function signOutReal() {
  await supabase?.auth.signOut();
}

// Load what this athlete has saved: module progress and worksheet entries.
export async function loadSaved(): Promise<{ progress: Record<number, number>; entries: Entry[] } | null> {
  if (!supabase) return null;
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const [prog, ents] = await Promise.all([
    supabase.from('module_progress').select('module_id, percent').eq('user_id', u.user.id),
    supabase.from('worksheet_entries').select('id, module, answers, ratings, source, created_at').eq('user_id', u.user.id).order('created_at', { ascending: false }).limit(1000),
  ]);
  const progress: Record<number, number> = {};
  for (const r of prog.data ?? []) progress[r.module_id as number] = r.percent as number;
  const entries: Entry[] = (ents.data ?? []).map((r) => ({
    id: r.id as string,
    module: r.module as number,
    date: r.created_at as string,
    values: r.answers as Entry['values'],
    ratings: (r.ratings as number[]) ?? [],
    source: (r.source as Entry['source']) ?? 'typed',
  }));
  return { progress, entries };
}

export async function saveProgressRemote(moduleId: number, percent: number) {
  if (!supabase) return;
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  await supabase
    .from('module_progress')
    .upsert({ user_id: u.user.id, module_id: moduleId, percent, completed_at: percent >= 100 ? new Date().toISOString() : null });
}

// Headers for calling our Edge Functions: the signed-in user's token when there is one, else the public anon key.
export async function functionHeaders(): Promise<Record<string, string>> {
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  return { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${session?.access_token ?? SUPABASE_ANON_KEY}` };
}
export const functionUrl = (name: string) => `${SUPABASE_URL}/functions/v1/${name}`;
