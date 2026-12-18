import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Avatar, ModuleStrip, MonoLabel, Panel, Stat } from '@/components/athletes';
import { Row, Screen, T, usePalette } from '@/components/ui';
import { modules } from '@/lib/data';
import { coachNotes, currentModule, lastActiveLabel, modulesDone, needsCheckIn, overall, roster } from '@/lib/team';
import { brand, fonts } from '@/lib/theme';
import { worksheets } from '@/lib/worksheets';

export default function AthleteDetail() {
  const p = usePalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const i = roster.findIndex((r) => r.id === id);
  const a = roster[i];
  const [nudged, setNudged] = useState(false);

  if (!a) {
    return (
      <Screen>
        <T>Athlete not found.</T>
      </Screen>
    );
  }

  const done = modulesDone(a) === 8;
  const cur = currentModule(a);
  const first = a.name.split(' ')[0];

  return (
    <Screen>
      <Stack.Screen options={{ title: a.name }} />
      <Row style={{ marginBottom: 14 }}>
        <Avatar name={a.name} i={i} size={56} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 26, color: p.ink }}>{a.name}</Text>
          <MonoLabel>{`${a.position} · Class of ${a.grad}`}</MonoLabel>
        </View>
      </Row>

      <Row style={{ gap: 8, marginBottom: 10 }}>
        <Stat label="Modules" value={String(modulesDone(a))} of="8" />
        <Stat label="Check-ins" value={String(a.checkIns)} of="7" />
        <Stat label="Workouts" value={String(a.workoutsThisWeek)} />
      </Row>

      {needsCheckIn(a) ? (
        <Panel tone="alert">
          <MonoLabel color={brand.orange}>Needs a nudge</MonoLabel>
          <T style={{ marginTop: 4 }}>{`${lastActiveLabel(a.daysSinceActive)}. ${a.workoutsThisWeek === 0 ? 'No workouts logged this week.' : ''}`}</T>
        </Panel>
      ) : null}

      <Panel>
        <Row style={{ marginBottom: 10 }}>
          <T kind="strong" style={{ flex: 1 }}>8-module arc</T>
          <T kind="mute" style={{ fontSize: 13 }}>{`${overall(a)}% overall`}</T>
        </Row>
        <ModuleStrip progress={a.progress} />
        {modules.map((m, k) => (
          <Row key={m.id} style={{ marginTop: 12 }}>
            <MonoLabel style={{ width: 28 }}>{`M${m.id}`}</MonoLabel>
            <T style={{ flex: 1, fontSize: 14, color: a.progress[k] ? p.ink : p.mute }}>{m.title}</T>
            <T style={{ fontSize: 13, color: a.progress[k] >= 100 ? brand.volt : a.progress[k] ? brand.orange : p.mute }}>
              {a.progress[k] >= 100 ? 'Done' : a.progress[k] ? `${a.progress[k]}%` : '—'}
            </T>
          </Row>
        ))}
      </Panel>

      <Panel style={{ backgroundColor: brand.black, borderColor: p.line }}>
        <MonoLabel color={brand.orange}>Latest 30-second check-in</MonoLabel>
        <T style={{ fontSize: 18, marginTop: 6, color: brand.offWhite }}>{a.lastCheckIn ? `"${a.lastCheckIn}"` : 'No check-in yet this week.'}</T>
      </Panel>

      {!done ? (
        <Panel tone="light">
          <MonoLabel color="#5E5E5B">{`Reinforce Module ${String(cur).padStart(2, '0')} · You say`}</MonoLabel>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 22, color: brand.black, marginVertical: 6 }}>{`"${worksheets[cur].cue}"`}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 14, color: brand.black }}>{`When: ${coachNotes[cur].when}`}</Text>
        </Panel>
      ) : null}

      <Pressable
        onPress={() => setNudged(true)}
        disabled={nudged}
        accessibilityRole="button"
        style={{ backgroundColor: nudged ? p.card : brand.orange, borderRadius: 14, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 6 }}>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 17, color: nudged ? p.mute : brand.black }}>{nudged ? `Nudge sent to ${first}` : done ? `Send ${first} a shoutout` : `Nudge ${first}`}</Text>
      </Pressable>
      <T kind="mute" style={{ fontSize: 12, marginTop: 10 }}>{`You see progress and check-ins. ${first}'s journal and worksheet answers stay private.`}</T>
    </Screen>
  );
}
