import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BigButton, DotGrid, MonoLabel, Panel, Pill, Ring, RosterRow, Stat } from '@/components/athletes';
import { BriefingChat } from '@/components/BriefingChat';
import { ParentHome } from '@/components/parent';
import { VideoPlayer } from '@/components/VideoPlayer';
import { WeatherCard } from '@/components/WeatherCard';
import { Button, Input, Row, Screen, T, usePalette } from '@/components/ui';
import { introVideo, modules } from '@/lib/data';
import { levelFor } from '@/lib/rewards';
import { dayKey, useStore } from '@/lib/store';
import { BLOCK_PRICE, BLOCK_SEATS, money, partner, TEAM_MIN } from '@/lib/pricing';
import { byNeed, coachNotes, finishedModule, roster, seats, seatTotal, team, teamEffort } from '@/lib/team';
import { brand, fonts } from '@/lib/theme';
import { describe, useWeather } from '@/lib/weather';
import { worksheets } from '@/lib/worksheets';

export default function Home() {
  const { role } = useStore();
  return role === 'coach' ? <CoachHome /> : role === 'parent' ? <ParentHome /> : <AthleteHome />;
}

function AthleteHome() {
  const p = usePalette();
  const { name, progress, doneCount, overallPct, checkIns, todayDone, toggleTask, streak, xp, workouts, plan, introWatched, setIntroWatched, journal, entries } = useStore();
  const next = modules.find((m) => (progress[m.id] ?? 0) < 100) ?? modules[modules.length - 1];
  const ws = worksheets[next.id];
  const seasonGoal = (() => {
    const e = entries.find((x) => x.module === 6 && typeof x.values.big === 'string' && x.values.big.trim());
    return e ? (e.values.big as string).trim() : '';
  })();
  const first = (name || 'Jordan Miles').split(' ')[0];
  const now = new Date();
  const hour = now.getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const weather = useWeather();
  const lvl = levelFor(xp);
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const thisWeek = checkIns.filter((d) => d >= dayKey(weekStart)).length;
  const tasks = [
    { id: 'checkin', title: '30-second check-in', sub: ws.checkIn[0], xp: 20 },
    { id: 'workout', title: '10-minute workout', sub: 'No equipment. Tap to start.', xp: 50, go: () => router.push('/workout') },
    { id: 'cue', title: `Say your cue: "${ws.cue}"`, sub: 'Use it at practice or in a game.', xp: 10 },
  ];
  const won = tasks.every((t) => todayDone.includes(t.id));

  return (
    <Screen>
      <Row style={{ marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
          <View>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: p.ink, textTransform: 'uppercase', letterSpacing: 1 }}>{now.toLocaleDateString('en-US', { weekday: 'long' })}</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 13, color: p.mute, textTransform: 'uppercase', letterSpacing: 1 }}>{now.toLocaleDateString('en-US', { month: 'long' })}</Text>
          </View>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 44, color: p.ink }}>{String(now.getDate())}</Text>
        </View>
        <Pill>
          <Text style={{ color: brand.orange }}>{'🔥'}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: p.ink }}>{streak ? `${streak} day check-in streak` : 'New streak starts today'}</Text>
        </Pill>
      </Row>

      <WeatherCard w={weather} />

      {introWatched ? null : (
        <>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 20, color: p.ink, marginBottom: 10 }}>Start here</Text>
          <VideoPlayer driveId={introVideo.driveVideoId} file={introVideo.videoFile} title={introVideo.title} onWatched={() => setIntroWatched(true)} />
          <Pressable onPress={() => setIntroWatched(true)} accessibilityRole="button" style={{ alignSelf: 'flex-end', paddingVertical: 4, marginBottom: 12 }}>
            <Text style={{ fontFamily: fonts.body, fontSize: 13, color: p.mute }}>Watched it? Move to Modules ›</Text>
          </Pressable>
        </>
      )}

      {plan === 'none' ? (
        <Panel tone="alert" onPress={() => router.push('/plans')}>
          <MonoLabel color={brand.orange}>Module 1 is free</MonoLabel>
          <T kind="strong" style={{ marginTop: 4 }}>{'Unlock all 8 modules  ›'}</T>
          <T kind="mute" style={{ fontSize: 13 }}>Buy your own, or enter a team code from your coach.</T>
        </Panel>
      ) : null}

      <Panel tone="light">
        <Row style={{ alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 28, lineHeight: 30, color: brand.black, textTransform: 'lowercase' }}>{(name || 'Jordan Miles').replace(' ', '\n')}</Text>
            <MonoLabel color="#5E5E5B" style={{ marginTop: 6 }}>Midfielder · Class of 2027</MonoLabel>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <MonoLabel color="#5E5E5B">{'✱ Level'}</MonoLabel>
            <Text style={{ fontFamily: fonts.monoBold, fontSize: 34, color: brand.orange }}>{String(lvl.level).padStart(2, '0')}</Text>
          </View>
        </Row>
        <View style={{ height: 8, borderRadius: 4, backgroundColor: '#DDE1DA', marginTop: 14, overflow: 'hidden' }}>
          <View style={{ width: `${lvl.pct}%`, height: '100%', backgroundColor: brand.orange }} />
        </View>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#5E5E5B', marginTop: 6 }}>{`${xp.toLocaleString()} / ${lvl.next.toLocaleString()} XP to Level ${lvl.level + 1}`}</Text>
      </Panel>

      <Panel>
        <Row style={{ alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <MonoLabel>Season</MonoLabel>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 56, lineHeight: 62, color: p.ink }}>
              {String(doneCount)}
              <Text style={{ color: p.mute }}>{'–8'}</Text>
            </Text>
            <MonoLabel>Modules done</MonoLabel>
          </View>
          <Ring pct={overallPct} size={110} label={`${overallPct}%`} sub="Program" />
        </Row>
        <View style={{ height: 1, backgroundColor: p.line, marginVertical: 14 }} />
        <Row style={{ alignItems: 'flex-start', gap: 18 }}>
          <View style={{ flex: 1.2 }}>
            <MonoLabel style={{ marginBottom: 8 }}>Last 30 days</MonoLabel>
            <DotGrid days={checkIns} />
          </View>
          <View style={{ flex: 1 }}>
            <MonoLabel style={{ marginBottom: 8 }}>Weekly goal</MonoLabel>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 20, color: p.ink }}>{`${thisWeek}/5`}</Text>
            <T kind="mute" style={{ fontSize: 12 }}>check-ins</T>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: p.line, marginTop: 8, overflow: 'hidden' }}>
              <View style={{ width: `${Math.min(100, (thisWeek / 5) * 100)}%`, height: '100%', backgroundColor: brand.orange }} />
            </View>
            <Text style={{ fontFamily: fonts.body, fontSize: 12, color: p.mute, textAlign: 'right', marginTop: 6 }}>{`${workouts.length} workouts`}</Text>
          </View>
        </Row>
      </Panel>

      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 14, marginBottom: 12 }}>{`${hello}, ${first}.`}</Text>

      <BriefingChat
        briefing={`This week is ${next.title}. ${ws.learn.split('. ')[0]}. Before practice, say "${ws.cue}" and do your check-in after.`}
        context={`Today the athlete is on Week ${next.id}, Module ${next.id} ${next.title}. Cue: "${ws.cue}". Today's tasks: 30-second check-in, 10-minute workout, say the cue at practice. ${todayDone.length} of 3 done. Check-in streak: ${streak} days.${weather && !weather.sample ? ` Weather now: ${weather.temp}°F, ${describe(weather.code, weather.isDay).label.toLowerCase()}, high ${weather.high}°F, ${weather.rain}% chance of rain.` : ''}`}
        suggestions={[`How do I use "${ws.cue}"?`, "I'm nervous for my next game", `Explain Module ${next.id} simply`]}
      />

      <Panel style={{ marginTop: 6 }}>
        <MonoLabel color={brand.orange}>{`Week ${next.id} of 8 · This week's module`}</MonoLabel>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 22, color: p.ink, marginTop: 8 }}>{`Module ${String(next.id).padStart(2, '0')} — ${next.title}`}</Text>
        <T kind="mute" style={{ marginTop: 4, marginBottom: 12 }}>{`${next.summary} · +250 XP`}</T>
        <BigButton title={`${(progress[next.id] ?? 0) ? 'Continue' : 'Start'} module · ${progress[next.id] ?? 0}%`} onPress={() => router.push(`/module/${next.id}`)} />
        <BigButton title={`▶  Watch the Module ${next.id} video`} tone="plain" onPress={() => router.push(`/module/${next.id}`)} style={{ marginTop: 8, borderWidth: 1, borderColor: p.line }} />
      </Panel>

      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 26, color: p.ink, marginTop: 18 }}>My Day</Text>
      <T kind="mute" style={{ marginBottom: 12 }}>{won ? 'Day won. See you tomorrow.' : `Finish all ${tasks.length} to win the day.`}</T>
      <Panel>
        {tasks.map((t, i) => {
          const on = todayDone.includes(t.id);
          return (
            <Pressable key={t.id} onPress={() => (t.go && !on ? t.go() : toggleTask(t.id, t.xp))} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: p.line }}>
              <Pressable onPress={() => toggleTask(t.id, t.xp)} accessibilityLabel={`Mark ${t.title} done`} hitSlop={8}
                style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: on ? brand.orange : p.mute, backgroundColor: on ? brand.orange : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on ? <Text style={{ color: brand.black, fontSize: 14 }}>✓</Text> : null}
              </Pressable>
              <View style={{ flex: 1 }}>
                <T kind="strong" style={{ textDecorationLine: on ? 'line-through' : 'none', color: on ? p.mute : p.ink }}>{t.title}</T>
                <T kind="mute" style={{ fontSize: 13 }}>{t.sub}</T>
              </View>
              <MonoLabel color={on ? brand.volt : p.mute}>{`+${t.xp} XP`}</MonoLabel>
            </Pressable>
          );
        })}
      </Panel>


      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 20, color: p.ink, marginTop: 12, marginBottom: 10 }}>Journal</Text>
      {[
        { title: 'Daily reflection', sub: journal[dayKey()]?.trim() ? 'Written today ✓' : "Today's prompt is waiting", go: () => router.push('/journal') },
        { title: `Week ${next.id} cue: "${ws.cue}"`, sub: `${ws.worksheet} · Module ${next.id}`, go: () => router.push(`/module/${next.id}`) },
        { title: 'Season goals', sub: seasonGoal ? `"${seasonGoal}"` : 'Set your 1 big goal and 2 daily goals', go: () => router.push('/module/6') },
      ].map((j) => (
        <Panel key={j.title} onPress={j.go}>
          <Row>
            <View style={{ flex: 1 }}>
              <T kind="strong">{j.title}</T>
              <T kind="mute">{j.sub}</T>
            </View>
            <Text style={{ fontSize: 18, color: p.mute }}>›</Text>
          </Row>
        </Panel>
      ))}
    </Screen>
  );
}

function CoachHome() {
  const p = usePalette();
  const { partner: isPartner } = useStore();
  const [nudged, setNudged] = useState<string[]>([]);
  const [shoutout, setShoutout] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goal, setGoal] = useState(`${team.goal} → ${team.reward}`);
  const week = team.week;
  const mod = modules[week - 1];
  const ws = worksheets[week];
  const notes = coachNotes[week];
  const list = [...roster].sort(byNeed);
  const checkIns = roster.reduce((s, a) => s + a.checkIns, 0);

  return (
    <Screen>
      <MonoLabel>{isPartner ? `Partner coach · ${partner.business}` : `Coach · ${team.name}`}</MonoLabel>
      <Row style={{ marginTop: 4, marginBottom: 14 }}>
        <Text style={{ flex: 1, fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink }}>Coaches Corner</Text>
        <View style={{ backgroundColor: p.card, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }}>
          <MonoLabel color={p.ink}>{`Week ${week} / 8`}</MonoLabel>
        </View>
      </Row>

      <Row style={{ gap: 8, marginBottom: 10 }}>
        <Stat label="Module done" value={String(finishedModule(week))} of={String(roster.length)} />
        <Stat label="Team effort" value={`${teamEffort()}%`} delta="6" />
        <Stat label="Check-ins" value={String(checkIns)} of={String(roster.length * 7)} />
      </Row>

      {isPartner ? (
        <Panel onPress={() => router.push('/partner')}>
          <Row style={{ marginBottom: 8 }}>
            <MonoLabel color={brand.volt} style={{ flex: 1 }}>{`Your teams · ${partner.seatsUsed} of ${partner.seatsBought} seats`}</MonoLabel>
            <T style={{ color: brand.orange, fontSize: 14 }}>{'Partner portal  ›'}</T>
          </Row>
          {partner.teams.map((t) => (
            <Row key={t.name} style={{ marginBottom: 4 }}>
              <T style={{ flex: 1, fontSize: 15 }}>{t.name}</T>
              <T kind="mute" style={{ fontSize: 13 }}>{`${t.athletes} athletes`}</T>
            </Row>
          ))}
        </Panel>
      ) : (
        <Panel tone="alert" onPress={() => router.push('/org')}>
          <MonoLabel color={brand.orange}>Clubs, facilities and multi-team programs</MonoLabel>
          <T kind="strong" style={{ fontSize: 19, marginTop: 4 }}>{'Bring RSF to every team you run  ›'}</T>
          <T kind="mute" style={{ fontSize: 13, marginTop: 2 }}>{`${BLOCK_SEATS} seats for ${money(BLOCK_PRICE)}, one seat pool shared across all your teams.`}</T>
          <Pressable onPress={() => router.push('/partner')} accessibilityRole="button" style={{ marginTop: 10, alignSelf: 'flex-start' }}>
            <T style={{ color: brand.orange, fontSize: 14 }}>{'Mental performance coach? Become a partner  ›'}</T>
          </Pressable>
        </Panel>
      )}

      <Panel style={{ borderColor: p.line }}>
        <Row>
          <View style={{ flex: 1 }}>
            <MonoLabel color={brand.volt}>{"This week's team goal"}</MonoLabel>
            {editingGoal ? (
              <Input value={goal} onChangeText={setGoal} autoFocus style={{ marginTop: 6 }} accessibilityLabel="Team goal" />
            ) : (
              <T kind="strong" style={{ fontSize: 17, marginTop: 4 }}>{goal}</T>
            )}
          </View>
          <Pressable onPress={() => setEditingGoal(!editingGoal)} accessibilityRole="button" style={{ backgroundColor: brand.orange, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10 }}>
            <Text style={{ fontFamily: fonts.bodyMedium, color: brand.black }}>{editingGoal ? 'Save' : 'Edit'}</Text>
          </Pressable>
        </Row>
      </Panel>

      <Panel tone="light" onPress={() => router.push({ pathname: '/module/[id]', params: { id: String(week) } })}>
        <Row style={{ marginBottom: 10 }}>
          <MonoLabel color="#5E5E5B" style={{ flex: 1 }}>{`Guidebook · Module ${String(week).padStart(2, '0')}`}</MonoLabel>
          <View style={{ backgroundColor: brand.orange, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
            <MonoLabel color={brand.black}>15-sec job</MonoLabel>
          </View>
        </Row>
        <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: '#5E5E5B', textTransform: 'uppercase' }}>You say</Text>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 24, color: brand.black, marginVertical: 6 }}>{`"${ws.cue}"`}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#5E5E5B', marginBottom: 10 }}>{`${mod.title}: ${ws.learn.split('. ')[0]}.`}</Text>
        <Row style={{ alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: '#5E5E5B', textTransform: 'uppercase' }}>When</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 14, color: brand.black, marginTop: 2 }}>{notes.when}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: '#5E5E5B', textTransform: 'uppercase' }}>Avoid</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 14, color: brand.black, marginTop: 2 }}>{notes.avoid}</Text>
          </View>
        </Row>
      </Panel>

      <Pressable onPress={() => setShoutout(true)} accessibilityRole="button" style={{ backgroundColor: shoutout ? p.card : brand.orange, borderRadius: 14, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 17, color: shoutout ? p.ink : brand.black }}>{shoutout ? 'Shoutout posted to the team' : '+  Give a shoutout'}</Text>
      </Pressable>

      <Row style={{ marginBottom: 8 }}>
        <T kind="strong" style={{ flex: 1, fontSize: 18 }}>{isPartner ? 'Clients' : 'Roster'}</T>
        <T kind="mute" style={{ fontSize: 13 }}>Needs a nudge first</T>
      </Row>
      {list.slice(0, 5).map((a) => (
        <RosterRow key={a.id} a={a} i={roster.indexOf(a)} nudged={nudged.includes(a.id)} onNudge={() => setNudged([...nudged, a.id])} />
      ))}
      <Button title={`See all ${roster.length} ${isPartner ? 'clients' : 'athletes'}`} variant="ghost" onPress={() => router.push('/athletes')} style={{ borderRadius: 14 }} />
      <Button title={isPartner ? `Client access · ${partner.seatsUsed} of ${partner.seatsBought} seats used` : `Team access · ${seats.filter((x) => x.status === 'Active').length} of ${seatTotal} seats active`} variant="ghost" onPress={() => router.push('/seats')} style={{ borderRadius: 14, marginTop: 8 }} />
      {isPartner ? null : (
        <Button title={`Single team of ${TEAM_MIN}+? Team code: 20% off for families`} variant="ghost" onPress={() => router.push('/fundraiser')} style={{ borderRadius: 14, marginTop: 8 }} />
      )}
      <Button title="Open coaches toolkit" variant="ghost" onPress={() => router.push('/toolkit')} style={{ borderRadius: 14, marginTop: 8 }} />
    </Screen>
  );
}
