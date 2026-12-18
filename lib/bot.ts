import { functionHeaders, functionUrl } from './backend';
import { AUDIENCE, SYSTEM } from './botPrompt';
import { backendOn } from './config';
import type { BotMsg, Role } from './store';

// The RSF Bot runs server-side (supabase/functions/rsf-bot) so the Claude API key
// never ships inside the app. In demo mode (the Claude preview) it answers through the page's "sample" capability.
export const botConfigured = backendOn;

// Shown when the server has no Claude key yet (or is down): a friendly note, never an error.
export const BOT_SOON = 'The RSF Bot is coming soon. Until then, try your module cue, or ask your coach.';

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
  let res: Response;
  try {
    res = await fetch(functionUrl('rsf-bot'), {
      method: 'POST',
      headers: await functionHeaders(),
      body: JSON.stringify({ role, messages, context: opts?.context }),
    });
  } catch {
    return BOT_SOON;
  }
  if (res.status === 429) return 'Lots of questions right now. Take a centering breath and try again in a minute.';
  if (!res.ok) return BOT_SOON;
  const data = (await res.json()) as { text?: string };
  return data.text ?? 'Something went wrong. Try again.';
}
