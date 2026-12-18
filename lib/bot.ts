import type { BotMsg, Role } from './store';
import { AUDIENCE, SYSTEM } from './botPrompt';

// The RSF Bot runs server-side (supabase/functions/rsf-bot) so the Claude API key
// never ships inside the app. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.
// With no server set up, the web build can still answer when it runs as a Claude artifact
// (the preview), through the page's "sample" capability.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const botConfigured = Boolean(url && anon);

type Sample = (input: BotMsg[], opts?: { cache?: boolean; onText?: (u: { text: string }) => void }) => Promise<{ text: string }>;
let samplePromise: Promise<Sample | null> | null = null;
function previewSample(): Promise<Sample | null> {
  const claude = (globalThis as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
  if (!claude?.use) return Promise.resolve(null);
  samplePromise ??= claude.use('sample').then((s) => (s as Sample) ?? null).catch(() => null);
  return samplePromise;
}

export async function botAvailable() {
  return botConfigured || (await previewSample()) !== null;
}

export async function askBot(role: Role, messages: BotMsg[], opts?: { context?: string; onText?: (text: string) => void }): Promise<string> {
  const context = opts?.context ? `\n\nCONTEXT: ${opts.context}` : '';
  if (!botConfigured) {
    const sample = await previewSample();
    if (!sample) return 'The RSF Bot is not connected yet. Add the Supabase settings from the README to turn it on.';
    const conv = messages.map((m) => ({ ...m }));
    conv[0] = { role: 'user', content: `${SYSTEM}\n\n${AUDIENCE[role] ?? AUDIENCE.athlete}${context}\n\nUSER MESSAGE: ${conv[0].content}` };
    try {
      const res = await sample(conv, { cache: false, onText: ({ text }) => opts?.onText?.(text) });
      return res.text;
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'rate_limited') return 'Lots of questions right now. Take a centering breath and try again in a minute.';
      if (code === 'not_granted') return 'The RSF Bot needs your OK to answer here. Tap ask again and allow it.';
      return 'Something went wrong. Try again.';
    }
  }
  const res = await fetch(`${url}/functions/v1/rsf-bot`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${anon}`, apikey: anon! },
    body: JSON.stringify({ role, messages, context: opts?.context }),
  });
  if (res.status === 429) return 'Lots of questions right now. Take a centering breath and try again in a minute.';
  if (!res.ok) return 'Something went wrong. Try again.';
  const data = (await res.json()) as { text?: string };
  return data.text ?? 'Something went wrong. Try again.';
}
