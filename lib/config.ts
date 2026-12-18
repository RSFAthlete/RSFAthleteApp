// Backend settings. The project URL and the anon key are public by design (Row Level Security protects the data);
// the Claude API key lives only in Supabase Edge Function secrets.
// EXPO_PUBLIC_DEMO=1 runs the app on sample data with no backend (used for the Claude preview, which can't reach outside servers).
const demo = process.env.EXPO_PUBLIC_DEMO === '1';

export const SUPABASE_URL = demo ? '' : (process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://fqkpvsecycggmawqyurm.supabase.co');
export const SUPABASE_ANON_KEY = demo
  ? ''
  : (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZxa3B2c2VjeWNnZ21hd3F5dXJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2MjMxMDIsImV4cCI6MjExMzE5OTEwMn0.CyCjXLNAXRnJLPSMJR40FAgxMAEss6pUTyjY-lpr3jw');
export const backendOn = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
