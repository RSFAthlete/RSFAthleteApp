// Module worksheet content, from the redesigned RSF athlete worksheets (worksheets/source/gen.py in project files).
// Kid-friendly, directive language. Each module has one cue the coach also uses.

export type Worksheet = {
  worksheet: string; // worksheet name
  learn: string; // what athletes are learning
  how: string[]; // numbered "what to do" steps
  cue: string; // the module cue, said by athlete and coach
  steps: [string, string][]; // the skill itself, label + instruction
  checkIn: string[]; // 30-second check-in statements
  quote: string; // success line
};

export const worksheets: Record<number, Worksheet> = {
  1: {
    worksheet: "60-Second Comeback Log",
    learn: "Everyone makes mistakes. Great players bounce back fast. Take 15 seconds to let it go, then 45 seconds to get ready for your next play.",
    how: ["Think of one mistake from today.", "Fill in the boxes from top to bottom.", "Next time, say your cue right after the mistake."],
    cue: "Reset. Next action.",
    steps: [["First 15 seconds", "Let it go. Don't replay it in your head."], ["Next 45 seconds", "Pick your next move. Then go do it hard."]],
    checkIn: ["I let the mistake go fast.", "I stopped thinking about it.", "I played my next play hard."],
    quote: "I bounce back in seconds.",
  },
  2: {
    worksheet: "The Cue Rep Challenge",
    learn: "Focus means picking ONE thing to look at or think about. When your mind wanders, you bring it back to that one thing.",
    how: ["Pick your cue and write it below.", "Each time you use it on purpose, make a tally mark ( | ) for that day.", "Add up your marks. Try to get 50 this week."],
    cue: "What's the focus?",
    steps: [["Step 1", "Pick ONE cue: something you can see or do."], ["Step 2", "Use the same cue on every rep."], ["Step 3", "Mind wandered? Go back to your cue."]],
    checkIn: ["I used my cue a lot this week.", "When my mind wandered, I came back to my cue.", "I played better when I used it."],
    quote: "One cue. Every rep.",
  },
  3: {
    worksheet: "Confidence Log",
    learn: "Confidence comes from practice, not from feeling hyped. When you've done the work, you can trust yourself.",
    how: ["Before practice or a game, think about how you got ready.", "Write 3 things you did well to get ready.", "Read them to yourself before you play."],
    cue: "Trust the work.",
    steps: [],
    checkIn: ["I got ready the right way.", "I trusted my practice.", "I thought about my work, not my nerves."],
    quote: "I did the work. I trust it.",
  },
  4: {
    worksheet: "Game-Speed Breath",
    learn: "When you get nervous or upset, your body speeds up. Slowing your breathing slows your body, so you can think clearly and play your best.",
    how: ["Practice the 4 steps every day.", "Use them in a game when you feel nervous, mad, or rushed.", "After, fill in the boxes."],
    cue: "Slow the body. Breathe.",
    steps: [["Step 1", "Breathe OUT all the way."], ["Step 2", "Breathe IN slowly."], ["Step 3", "Drop your shoulders."], ["Step 4", "Look at your cue."]],
    checkIn: ["I used my breath when I got upset or nervous.", "My body slowed down.", "I didn't rush."],
    quote: "Breathe first, then play.",
  },
  5: {
    worksheet: "Daily Mental Workout — 3×30",
    learn: "Your brain can practice too. When you picture yourself playing well, your body learns to do it for real.",
    how: ["Fill in the 3 lists below.", "Close your eyes. Picture each list for 30 seconds.", "Do it every day. Check off each day at the bottom."],
    cue: "Mental reps matter.",
    steps: [["30 seconds", "Picture great plays you've made."], ["30 seconds", "Picture your next game going well."], ["30 seconds", "Picture today going well."]],
    checkIn: ["I did my Mental Workout this week.", "I did it almost every day.", "I felt calmer and more ready."],
    quote: "What I picture, I play.",
  },
  6: {
    worksheet: "The 1–2 Goal Worksheet",
    learn: "A big goal tells you where you're going. Small daily goals are the steps that get you there.",
    how: ["Write your 1 big goal for the season.", "Write 2 small things you'll do every day to get there.", "Check a box each day you do them."],
    cue: "Execute the process.",
    steps: [["1 Big goal (product)", "What you want by the end of the season."], ["2 Daily goals (process)", "What you'll do each day to get there."]],
    checkIn: ["I did my daily goals.", "I kept doing them all week.", "I focused on my work, not the score."],
    quote: "Win the day. Stack the days.",
  },
  7: {
    worksheet: "The One-Improvement Review",
    learn: "Mistakes aren't bad. They show you what to work on next. Every mistake can teach you something.",
    how: ["After every practice or game, think of one mistake.", "Write what it taught you.", "Write one thing you'll do better next time."],
    cue: "What's the fix?",
    steps: [["Mistake", "What went wrong? No blaming."], ["Lesson", "What did it teach you?"], ["Fix", "What will you do better next time?"]],
    checkIn: ["I learned from my mistake.", "I used what I learned.", "I didn't stay mad for long."],
    quote: "Mistakes teach me. I find the fix.",
  },
  8: {
    worksheet: "Power Phrase Worksheet",
    learn: "The words you say to yourself matter. When you keep saying who you want to be, you start to become that player.",
    how: ["Write your Power Phrase below.", "Say it to yourself on purpose all day.", "Each time, make a tally mark where you said it. Try for 10–20 a day."],
    cue: "Power Phrase.",
    steps: [],
    checkIn: ["I said my Power Phrase a lot today.", "I used it when things got hard.", "I talked to myself like a teammate."],
    quote: "I am the player I say I am.",
  },
};

// ---- Answerable worksheets ----
// Each module's worksheet as form fields, matching the printed worksheet boxes.
// kind: text = one answer box; list = numbered answers (n); count = a number (tally total); days = Mon–Sun checkboxes.
export type Field =
  | { id: string; kind: 'text'; label: string; example?: string }
  | { id: string; kind: 'list'; label: string; n: number; example?: string }
  | { id: string; kind: 'count'; label: string; goal?: string }
  | { id: string; kind: 'days'; label: string };

export const fields: Record<number, Field[]> = {
  1: [
    { id: 'happened', kind: 'text', label: 'Write what happened.', example: 'I missed an easy shot.' },
    { id: 'felt', kind: 'text', label: 'Write how it made you feel.', example: 'Mad and embarrassed.' },
    { id: 'better', kind: 'text', label: "Write ONE thing you'll do better.", example: 'Keep my eyes on the rim.' },
    { id: 'result', kind: 'text', label: 'Write what happened when you did it.', example: 'I made my next shot.' },
  ],
  2: [
    { id: 'cue', kind: 'text', label: 'Write your cue.', example: '"Eyes on the ball."' },
    { id: 'reps', kind: 'count', label: 'How many times did you use your cue on purpose this week?', goal: 'Goal: 50' },
  ],
  3: [
    { id: 'ready', kind: 'list', n: 3, label: 'Write 3 things you did well to get ready.', example: 'I shot 25 free throws.' },
    { id: 'because', kind: 'text', label: 'Finish this sentence: "I\'m ready today because…"', example: 'I practiced my serve every day this week.' },
  ],
  4: [
    { id: 'feeling', kind: 'text', label: 'Write the feeling you had when you used your breath.', example: 'Nervous before a big free throw.' },
    { id: 'focus', kind: 'text', label: 'Write what happened to your focus.', example: 'My mind got quiet and I could think again.' },
    { id: 'played', kind: 'text', label: 'Write what happened to how you played.', example: 'I made the shot.' },
  ],
  5: [
    { id: 'great', kind: 'list', n: 3, label: "Write 3 GREAT PLAYS you've made before.", example: 'My diving catch in the last game.' },
    { id: 'next', kind: 'list', n: 3, label: 'Write 3 things you WILL DO WELL in your next game.', example: 'Talk to my teammates on defense.' },
    { id: 'today', kind: 'list', n: 3, label: 'Write 3 things you WILL DO WELL today.', example: 'Sprint to every drill.' },
    { id: 'days', kind: 'days', label: 'Check each day you did your Mental Workout.' },
  ],
  6: [
    { id: 'big', kind: 'text', label: 'Write your 1 BIG goal for the season.', example: 'Make the all-star team.' },
    { id: 'daily1', kind: 'text', label: 'Daily goal 1:', example: 'Shoot 50 free throws.' },
    { id: 'daily2', kind: 'text', label: 'Daily goal 2:', example: 'Do my 3×30 mental workout.' },
    { id: 'days', kind: 'days', label: 'Check each day you did both daily goals.' },
  ],
  7: [
    { id: 'mistake', kind: 'text', label: 'Write one mistake you made.', example: 'I passed without looking.' },
    { id: 'lesson', kind: 'text', label: 'Write what it taught you.', example: 'Look first, then pass.' },
    { id: 'fix', kind: 'text', label: 'Write ONE thing you WILL do better next time.', example: 'Find my teammate before I pass.' },
  ],
  8: [
    { id: 'phrase', kind: 'text', label: 'Write your POWER PHRASE. Make it sound like the player you want to be.', example: '"I am confident and tough. I outwork everyone."' },
    { id: 'count', kind: 'count', label: 'How many times did you say it today?', goal: 'Goal: 10–20' },
  ],
};

// The mental performance areas the Year in Review scores. Each module trains one area.
export const areas = [
  { id: 'resilience', name: 'Resilience', blurb: 'Bouncing back from mistakes', modules: [1, 7] },
  { id: 'focus', name: 'Focus', blurb: 'One cue, every rep', modules: [2] },
  { id: 'confidence', name: 'Confidence', blurb: 'Trusting your preparation', modules: [3] },
  { id: 'composure', name: 'Composure', blurb: 'Staying calm at game speed', modules: [4] },
  { id: 'visualization', name: 'Mental reps', blurb: 'Picturing success', modules: [5] },
  { id: 'discipline', name: 'Process', blurb: 'Daily goals that build the big one', modules: [6] },
  { id: 'selftalk', name: 'Self-talk', blurb: 'Talking to yourself like a teammate', modules: [8] },
] as const;

export const ratingLabels = ['Not yet', 'A little', 'Sometimes', 'Mostly', 'Yes!'];

export type EntryValue = string | string[] | number | boolean[];
export type Entry = {
  id: string;
  module: number;
  date: string; // ISO time submitted
  values: Record<string, EntryValue>;
  ratings: number[]; // 1–5 for each 30-second check-in statement (0 = skipped)
  source?: 'typed' | 'photo';
  photo?: string; // small JPEG data URL of a handwritten sheet (live app: Supabase Storage path)
};
