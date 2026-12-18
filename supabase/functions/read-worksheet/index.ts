// read-worksheet: Supabase Edge Function that reads a photo of a handwritten RSF worksheet with Claude
// and returns the athlete's answers as JSON text (the app parses and shows it for the athlete to check).
// Deploy: supabase functions deploy read-worksheet
// Secret: supabase secrets set ANTHROPIC_API_KEY=...
import Anthropic from 'npm:@anthropic-ai/sdk';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  // No Claude key yet: tell the app, which shows "coming soon" instead of an error.
  if (!Deno.env.get('ANTHROPIC_API_KEY')) return Response.json({ error: 'not_configured' }, { status: 503, headers: cors });
  try {
    const { prompt, image } = (await req.json()) as { prompt: string; image: string };
    const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/.exec(image ?? '');
    if (!m || typeof prompt !== 'string') return Response.json({ error: 'bad_request' }, { status: 400, headers: cors });
    if (m[2].length > 6_000_000) return Response.json({ error: 'too_large' }, { status: 413, headers: cors });

    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: 'You transcribe youth athletes\' handwritten worksheets into JSON for the RSF Athlete app. Reply with only the JSON object asked for.',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: m[1] as 'image/jpeg', data: m[2] } },
            { type: 'text', text: prompt.slice(0, 4000) },
          ],
        },
      ],
    });
    const text = response.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n').trim();
    return Response.json({ text }, { headers: cors });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return Response.json({ error: 'rate_limited' }, { status: 429, headers: cors });
    console.error(err);
    return Response.json({ error: 'server_error' }, { status: 500, headers: cors });
  }
});
