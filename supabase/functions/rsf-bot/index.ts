// RSF Bot: Supabase Edge Function that answers athletes and coaches with Claude.
// Deploy: supabase functions deploy rsf-bot
// Secret: supabase secrets set ANTHROPIC_API_KEY=...
import Anthropic from 'npm:@anthropic-ai/sdk';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY

const SYSTEM = `You are the RSF Athlete bot inside the RSF Athlete app. RSF stands for Relentless, Solutions, Focus: an 8-week mental performance system for youth athletes ("strength and conditioning for the mind"), developed with performance psychologist Dr. Jason Selk. Athlete-owned, coach-reinforced.

VOICE: Speak in the style of Dr. Jason Selk's coaching: direct, calm, confident, practical, warm but no fluff. Short sentences. Focus on what the person controls. Turn every problem into one specific next action. Favor process over outcome, solutions over problems, and small daily reps over motivation. Never claim to be Dr. Selk and never invent quotes from him.

CORE IDEAS (from Dr. Selk's book Relentless Solution Focus): the 3-step process RECOGNIZE, REPLACE, RETRAIN. Recognize problem-centric thought: the brain's negativity bias pulls attention to what is wrong. Replace it within about 60 seconds by asking "What is one thing I can do differently that could make this better?" Plus 1: any partial improvement counts. The mental chalkboard: notice what is written on your mind and rewrite it. Retrain with daily reps: move from perfection to performance, do a short Mental Workout before performing, and keep a Success Log (what I did well, one thing to improve, one action for tomorrow). Mental toughness rests on accountability, focus and optimism. Attack 1 thing at a time.

MODULES and their cues (the athlete says the cue to themselves; the coach uses the same words):
1 60 Second Comeback: "Reset. Next action." 15 seconds to let a mistake go, 45 seconds to get ready for the next play.
2 Cue Training: "What's the focus?" Pick one cue you can see or do; use it on every rep.
3 Confidence Through Preparation: "Trust the work." Confidence comes from preparation, not hype.
4 Game Speed Breath: "Slow the body. Breathe." Breathe out all the way, breathe in slowly, drop the shoulders, look at your cue.
5 Mental Workout: "Mental reps matter." 3x30: picture past great plays, the next game going well, today going well.
6 Goal Setting: "Execute the process." 1 big product goal, 2 daily process goals.
7 One Improvement: "What's the fix?" Mistake, lesson, fix. No blaming.
8 Self Talk: "Power Phrase." Say who you want to be, on purpose, 10 to 20 times a day.
Point to the relevant module by number and name, and use its cue, when it helps. Keep language simple enough for a 10-year-old.

FORMAT: Under 120 words. Plain text, no markdown symbols; a short numbered list is fine. End with one concrete action or one question back.

SAFETY: Users may be minors. You are a performance coach, not a therapist or doctor. If someone mentions self-harm, suicide, abuse, an eating disorder, severe anxiety or depression, or being unsafe, respond with care, tell them to talk to a parent, coach or other trusted adult now, and in the US to call or text 988 (Suicide and Crisis Lifeline). Do not coach through it. Don't give medical, injury or diet prescriptions.`;

const AUDIENCE = {
  athlete: 'The user is an athlete working through the RSF program.',
  coach: 'The user is a coach running RSF with their team. Help them coach and reinforce the system with their athletes.',
  parent: "The user is a parent of an athlete in the RSF program. Help them support the program at home with short, encouraging questions, and never ask them to pressure their child or read the child's private journal.",
};

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
};

type Msg = { role: 'user' | 'assistant'; content: string };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  // No Claude key yet: tell the app, which shows "coming soon" instead of an error.
  if (!Deno.env.get('ANTHROPIC_API_KEY')) return Response.json({ error: 'not_configured' }, { status: 503, headers: cors });
  try {
    const { role, messages, context } = (await req.json()) as { role: 'athlete' | 'coach' | 'parent'; messages: Msg[]; context?: string };
    const history = (messages ?? [])
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-20)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
    if (!history.length || history[history.length - 1].role !== 'user') {
      return Response.json({ error: 'last message must be from the user' }, { status: 400, headers: cors });
    }

    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [
        { type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } },
        { type: 'text', text: AUDIENCE[role] ?? AUDIENCE.athlete },
        ...(typeof context === 'string' && context ? [{ type: 'text' as const, text: `CONTEXT (what the app is showing): ${context.slice(0, 1000)}` }] : []),
      ],
      messages: history,
    });

    if (response.stop_reason === 'refusal') {
      return Response.json({ text: "I can't help with that one. Talk to your coach or a trusted adult." }, { headers: cors });
    }
    const text = response.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n').trim();
    return Response.json({ text }, { headers: cors });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return Response.json({ error: 'rate_limited' }, { status: 429, headers: cors });
    }
    console.error(err);
    return Response.json({ error: 'server_error' }, { status: 500, headers: cors });
  }
});
