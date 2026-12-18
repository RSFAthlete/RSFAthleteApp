import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { MonoLabel, Panel, RosterRow, Stat } from '@/components/athletes';

import { Bar, Button, Card, Chip, Hero, Input, NumBox, Row, Screen, Section, T, usePalette } from '@/components/ui';
import { driveUrl, introVideos, modules, sampleJournal } from '@/lib/data';
import { useStore } from '@/lib/store';
import { byNeed, coachNotes, finishedModule, roster, team, teamEffort } from '@/lib/team';
import { brand, fonts } from '@/lib/theme';
import { worksheets } from '@/lib/worksheets';

export default function Home() {
  const { role } = useStore();
  return role === 'coach' ? <CoachHome /> : <AthleteHome />;
}

function AthleteHome() {
  const { progress, doneCount, overallPct, teamChat } = useStore();
  const next = modules.find((m) => (progress[m.id] ?? 0) < 100) ?? modules[modules.length - 1];
  const last = teamChat[teamChat.length - 1];

  return (
    <Screen>
      <Hero kicker={`Week ${next.id} of 8`} title="Let's go, Jordan">
        <T style={{ color: brand.black, marginVertical: 8 }}>{doneCount} of 8 modules complete</T>
        <Bar pct={overallPct} onBlue />
        <Button title={`Continue module ${next.id} >>`} onPress={() => router.push(`/module/${next.id}`)} style={{ marginTop: 14, alignSelf: 'flex-start' }} />
      </Hero>

      <View style={{ backgroundColor: brand.black, padding: 12, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <T kind="kicker" style={{ color: brand.volt }}>{"Today's rep"}</T>
        <T style={{ color: brand.offWhite, flex: 1, fontSize: 14 }}>Pressure is inevitable. Response is trainable.</T>
      </View>

      <Section title="Start here" />
      {introVideos.map((v) => (
        <Card key={v.title} onPress={() => WebBrowser.openBrowserAsync(driveUrl(v.driveVideoId))}>
          <Row>
            <NumBox>▶</NumBox>
            <View style={{ flex: 1 }}>
              <T kind="strong">{v.title}</T>
              <T kind="mute">Video</T>
            </View>
          </Row>
        </Card>
      ))}

      <Section title="Team chat" />
      <Card onPress={() => router.push('/team')}>
        <Row>
          <NumBox>VS</NumBox>
          <View style={{ flex: 1 }}>
            <T kind="strong">Varsity Soccer</T>
            <T kind="mute">{`${last.from}: ${last.text}`}</T>
          </View>
          <Chip label="New" tone="new" />
        </Row>
      </Card>

      <Section title="Journal links" />
      {sampleJournal.map((j) => (
        <Card key={j.title} onPress={() => WebBrowser.openBrowserAsync(j.url)}>
          <Row>
            <View style={{ flex: 1 }}>
              <T kind="strong">{j.title}</T>
              <T kind="mute">{j.kind}</T>
            </View>
            <Text style={{ fontSize: 18 }}>↗</Text>
          </Row>
        </Card>
      ))}
    </Screen>
  );
}

function CoachHome() {
  const p = usePalette();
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
      <MonoLabel>{`Coach · ${team.name}`}</MonoLabel>
      <Row style={{ marginTop: 4, marginBottom: 14 }}>
        <Text style={{ flex: 1, fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink }}>Dashboard</Text>
        <View style={{ backgroundColor: p.card, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }}>
          <MonoLabel color={p.ink}>{`Week ${week} / 8`}</MonoLabel>
        </View>
      </Row>

      <Row style={{ gap: 8, marginBottom: 10 }}>
        <Stat label="Module done" value={String(finishedModule(week))} of={String(roster.length)} />
        <Stat label="Team effort" value={`${teamEffort()}%`} delta="6" />
        <Stat label="Check-ins" value={String(checkIns)} of={String(roster.length * 7)} />
      </Row>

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
        <T kind="strong" style={{ flex: 1, fontSize: 18 }}>Roster</T>
        <T kind="mute" style={{ fontSize: 13 }}>Needs a nudge first</T>
      </Row>
      {list.slice(0, 5).map((a) => (
        <RosterRow key={a.id} a={a} i={roster.indexOf(a)} nudged={nudged.includes(a.id)} onNudge={() => setNudged([...nudged, a.id])} />
      ))}
      <Button title={`See all ${roster.length} athletes`} variant="ghost" onPress={() => router.push('/athletes')} style={{ borderRadius: 14 }} />
      <Button title="Open coaches toolkit" variant="ghost" onPress={() => router.push('/toolkit')} style={{ borderRadius: 14, marginTop: 8 }} />
    </Screen>
  );
}
