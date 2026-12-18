import { supabase } from './supabase';
import { fields, worksheets, type Entry, type EntryValue } from './worksheets';

// Worksheet submissions. Kept on the device in the app state; when Supabase is set up they are also
// saved to the worksheet_entries table (migration 0003) under the signed-in athlete's profile.
export async function saveEntryRemote(e: Entry) {
  if (!supabase) return;
  try {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return;
    let photo_path: string | null = null;
    if (e.photo?.startsWith('data:')) {
      const blob = await (await fetch(e.photo)).blob();
      photo_path = `${user.id}/${e.id}.jpg`;
      await supabase.storage.from('worksheet-photos').upload(photo_path, blob, { contentType: 'image/jpeg', upsert: true });
    }
    await supabase.from('worksheet_entries').insert({
      user_id: user.id,
      module: e.module,
      answers: e.values,
      ratings: e.ratings,
      source: e.source ?? 'typed',
      photo_path,
      created_at: e.date,
    });
  } catch {
    // Offline or not set up yet: the entry stays on the device.
  }
}

// ---- Reading a photo of a handwritten worksheet ----

type Sample = ((input: string | { role: 'user' | 'assistant'; content: string }[], opts?: { images?: Blob[]; cache?: boolean }) => Promise<{ text: string }>) & {
  limits?: () => Promise<{ images?: boolean }>;
};
function previewSample(): Promise<Sample | null> {
  const claude = (globalThis as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
  if (!claude?.use) return Promise.resolve(null);
  return claude.use('sample').then((s) => (s as Sample) ?? null).catch(() => null);
}

export function sheetPrompt(module: number) {
  const w = worksheets[module];
  const f = fields[module];
  const spec = f
    .map((x) =>
      x.kind === 'list'
        ? `"${x.id}": array of ${x.n} strings — "${x.label}"`
        : x.kind === 'count'
          ? `"${x.id}": number — "${x.label}" (add up tally marks if the sheet has them)`
          : x.kind === 'days'
            ? `"${x.id}": array of 7 booleans, Mon..Sun — "${x.label}"`
            : `"${x.id}": string — "${x.label}"`,
    )
    .join('\n');
  return `This is a photo of a youth athlete's handwritten RSF worksheet: Module ${module}, "${w.worksheet}".
Transcribe what the athlete wrote into JSON. Copy their words as written (fix only obvious spelling). Use "" or [] when a box is empty or unreadable. Ignore the printed examples.
Fields:
${spec}
"checks": array of ${w.checkIn.length} booleans or null, for the check-in boxes: ${w.checkIn.map((c) => `"${c}"`).join(', ')}
"matches": true if this looks like the Module ${module} worksheet, else false.
Reply with only the JSON object.`;
}

export type SheetResult = { values: Record<string, EntryValue>; ratings: number[]; matches: boolean };

export function parseSheet(module: number, text: string): SheetResult {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('unreadable');
  const j = JSON.parse(m[0]) as Record<string, unknown>;
  const values: Record<string, EntryValue> = {};
  for (const f of fields[module]) {
    const v = j[f.id];
    if (f.kind === 'list') values[f.id] = Array.from({ length: f.n }, (_, i) => (Array.isArray(v) && typeof v[i] === 'string' ? (v[i] as string) : ''));
    else if (f.kind === 'count') values[f.id] = typeof v === 'number' ? v : Number(v) || 0;
    else if (f.kind === 'days') values[f.id] = Array.from({ length: 7 }, (_, i) => Array.isArray(v) && v[i] === true);
    else values[f.id] = typeof v === 'string' ? v : '';
  }
  const checks = Array.isArray(j.checks) ? (j.checks as unknown[]) : [];
  const ratings = worksheets[module].checkIn.map((_, i) => (checks[i] === true ? 5 : checks[i] === false ? 2 : 0));
  return { values, ratings, matches: j.matches !== false };
}

// Resize a picked photo to a small JPEG (keeps storage light and the upload fast).
export async function shrinkPhoto(file: Blob, max = 1100): Promise<{ blob: Blob; dataUrl: string }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', 0.72);
    const blob = await (await fetch(dataUrl)).blob();
    return { blob, dataUrl };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Read a handwritten sheet. Live app: the read-worksheet edge function. Preview: the page's Claude access.
export async function readSheet(module: number, photo: { blob: Blob; dataUrl: string }): Promise<SheetResult> {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (url && anon) {
    const res = await fetch(`${url}/functions/v1/read-worksheet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${anon}`, apikey: anon },
      body: JSON.stringify({ prompt: sheetPrompt(module), image: photo.dataUrl }),
    });
    if (!res.ok) throw new Error(res.status === 429 ? 'rate_limited' : 'failed');
    return parseSheet(module, ((await res.json()) as { text: string }).text);
  }
  const sample = await previewSample();
  if (!sample) throw new Error('not_connected');
  const res = await sample(sheetPrompt(module), { images: [photo.blob], cache: false });
  return parseSheet(module, res.text);
}
