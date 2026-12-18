// Content for the 8-week RSF Athlete program.
// Videos: Matt's new 16x9 cuts (Drive folder 1XrWs2eHHfbotTiVR_wjGdsajeWaV7KWC, Dec 2026) for modules 1-6 and the intro.
// Modules 7-8 and the welcome video still point at the November "Updated Base Videos" until new cuts arrive.
// Replace with Vimeo IDs once uploaded.

export type Module = {
  id: number;
  title: string;
  summary: string; // the module's success line, from the worksheets
  driveVideoId: string;
  vimeoId?: string;
  videoFile?: string; // compressed copy hosted next to the web app (videos/...), plays inline on web
  pdfUrl?: string;
  podcastUrl?: string;
};

export const modules: Module[] = [
  { id: 1, title: '60 Second Comeback', summary: 'I bounce back in seconds.', driveVideoId: '1seWN_6VQdlji8ICFPr4EXNdY9fORssMJ', videoFile: 'videos/module-1.mp4' },
  { id: 2, title: 'Cue Training', summary: 'One cue. Every rep.', driveVideoId: '1nK4MOySAzDowl0PPSS64-GGmbxhaTzrN', videoFile: 'videos/module-2.mp4' },
  { id: 3, title: 'Confidence Through Preparation', summary: 'I did the work. I trust it.', driveVideoId: '1v0S6Er3-G5KWZ01cT-4hrnhth9Qskzls', videoFile: 'videos/module-3.mp4' },
  { id: 4, title: 'Game Speed Breath', summary: 'Breathe first, then play.', driveVideoId: '1BcuaeBfA-uqUO2EXqhn3iTZEWw6WXkEA', videoFile: 'videos/module-4.mp4' },
  { id: 5, title: 'Mental Workout', summary: 'What I picture, I play.', driveVideoId: '1wlWqsPsz7YLsuPPwlVVVAQAjyh-Hg4mx', videoFile: 'videos/module-5.mp4' },
  { id: 6, title: 'Goal Setting', summary: 'Win the day. Stack the days.', driveVideoId: '1JJBJMXdheab23rL8b5Kya07nLf0JOwmZ', videoFile: 'videos/module-6.mp4' },
  { id: 7, title: 'One Improvement', summary: 'Mistakes teach me. I find the fix.', driveVideoId: '1h_C-cCKSrxddARHgc7BvAF-pOikfQks_' },
  { id: 8, title: 'Self Talk', summary: 'I am the player I say I am.', driveVideoId: '1gmNw12Hr7LkkfRdMNrhcmw4mV_A7Bhnc' },
];

// The "Start here" video. Shown on Home until the athlete has watched it, then at the top of Modules.
export const introVideo: { title: string; driveVideoId: string; videoFile?: string } = {
  title: 'Introduction',
  driveVideoId: '16UOL11bN0m5yru078_hhTD1n4D5vyEbM',
  videoFile: 'videos/intro.mp4',
};

export const driveUrl = (id: string) => `https://drive.google.com/file/d/${id}/view`;
export const drivePreview = (id: string) => `https://drive.google.com/file/d/${id}/preview`;

// PDFs from the same Drive folder.
export const worksheetsPdf = driveUrl('1tU8nQKf-2SNXjBpxDaMiXANpa9OijfE_'); // all 8 module worksheets
export const coachesToolkitPdf = driveUrl('1mgJF-G9hP0srYy9Nd9tHwb-tzKpBMWbP');
export const videoUrl = (m: { driveVideoId: string; vimeoId?: string }) =>
  m.vimeoId ? `https://player.vimeo.com/video/${m.vimeoId}` : driveUrl(m.driveVideoId);

// ---- Sample data below. Replaced by Supabase queries (see supabase/migrations). ----

export const sampleSchedule = [
  { day: 'Mon', time: '6:00 AM', title: 'Strength session', place: 'Weight room' },
  { day: 'Tue', time: '3:30 PM', title: 'Team practice', place: 'Main field' },
  { day: 'Wed', time: '7:00 PM', title: 'Module 3 group call', place: 'Video call' },
  { day: 'Thu', time: '3:30 PM', title: 'Team practice', place: 'Main field' },
  { day: 'Sat', time: '10:00 AM', title: 'Game vs. Eastside', place: 'Away' },
];

export const sampleJournal = [
  { title: 'Daily reflection', kind: 'Google Doc', url: 'https://docs.google.com' },
  { title: 'Week 2 cue journal', kind: 'Notion page', url: 'https://notion.so' },
  { title: 'Season goals', kind: 'Google Doc', url: 'https://docs.google.com' },
];

export const toolkit: { title: string; meta: string; url?: string }[] = [
  { title: 'RSF Athlete Coaches Toolkit', meta: 'PDF', url: coachesToolkitPdf },
  { title: 'Athlete worksheets, all 8 modules', meta: 'PDF', url: worksheetsPdf },
  { title: 'Session plans for all 8 modules', meta: 'PDF' },
  { title: 'Team discussion cards', meta: 'PDF' },
  { title: 'Parent intro letter', meta: 'Editable doc' },
  { title: 'Athlete check-in template', meta: 'Editable doc' },
];

export const botPrompts = {
  athlete: ["I get nervous before big games", "I made a mistake and can't let it go", 'How do I do the mental workout?', "I'm not getting playing time"],
  parent: ['How do I talk about a bad game?', 'My kid gets nervous before games', 'How can I support the program at home?'],
  coach: ['My team folds under pressure', 'How do I run the success log with my team?', 'An athlete is in a slump', 'How do I reinforce Module 1 this week?'],
};

// Parent view: what to ask on the car ride home, by module. Draft wording.
export const carRide: Record<number, { instead: string; ask: string }> = {
  1: { instead: 'shake it off', ask: 'What was your reset today, and what was your next play?' },
  2: { instead: 'just focus', ask: 'What was your cue today? When did you use it?' },
  3: { instead: "don't be nervous", ask: 'What did you do this week to get ready?' },
  4: { instead: 'calm down', ask: 'When did you use your breath today?' },
  5: { instead: 'you need to want it more', ask: 'What did you picture in your mental workout?' },
  6: { instead: 'did you win?', ask: 'What part of your process did you nail today?' },
  7: { instead: 'what went wrong?', ask: "What's one thing you'll fix this week?" },
  8: { instead: "don't be so hard on yourself", ask: "What's your Power Phrase right now?" },
};
