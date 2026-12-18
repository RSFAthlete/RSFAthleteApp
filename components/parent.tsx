import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { MonoLabel, Panel } from '@/components/athletes';
import { Row, Screen, T, usePalette } from '@/components/ui';
import { carRide, modules } from '@/lib/data';
import { levelFor } from '@/lib/rewards';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

// Parent view: progress and points only. The athlete's journal, worksheet answers and self-talk stay private.
// Sample: the parent is linked to Jordan. In production a parent links by an invite from the athlete or coach.
export function ParentHome() {
  const p = usePalette();
  const { progress, streak, xp, workouts, minor } = useStore();
  const child = 'Jordan';
  const week = (modules.find((m) => (progress[m.id] ?? 0) < 100) ?? modules[7]).id;
  const mod = modules[week - 1];
  const talk = carRide[week];
  const minutes = workouts.slice(0, 7).reduce((a, w) => a + w.minutes, 0);

  if (!minor) {
    return (
      <Screen>
        <MonoLabel>Parent view</MonoLabel>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 28, color: p.ink, marginTop: 4, marginBottom: 10 }}>Parent view is off</Text>
        <T kind="mute">{`${child} is 18 or older, so the parent view isn't linked. It's only for athletes under 18.`}</T>
      </Screen>
    );
  }

  return (
    <Screen>
      <MonoLabel>Parent view</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 32, color: p.ink, marginTop: 4, marginBottom: 14 }}>{`${child}'s season`}</Text>

      <Panel tone="light">
        <Row style={{ marginBottom: 12 }}>
          <Text style={{ flex: 1, fontFamily: fonts.bodyMedium, fontSize: 17, color: brand.black }}>8-week arc</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#5E5E5B' }}>{`Week ${week} of 8`}</Text>
        </Row>
        <View style={{ flexDirection: 'row', gap: 5 }}>
          {modules.map((m) => {
            const pct = progress[m.id] ?? 0;
            return (
              <View key={m.id} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: '#DDE1DA', overflow: 'hidden' }}>
                <View style={{ width: `${Math.min(100, pct)}%`, height: '100%', backgroundColor: brand.orange }} />
              </View>
            );
          })}
        </View>
        <Row style={{ marginTop: 16, alignItems: 'flex-start' }}>
          {[
            [`${streak} days`, 'Check-in streak'],
            [`${minutes} min`, 'Workouts logged'],
            [`Lvl ${levelFor(xp).level}`, `${xp.toLocaleString()} pts`],
          ].map(([big, small]) => (
            <View key={small} style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 22, color: brand.black }}>{big}</Text>
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: '#5E5E5B' }}>{small}</Text>
            </View>
          ))}
        </Row>
      </Panel>

      <Panel style={{ backgroundColor: brand.black, borderColor: p.line }}>
        <MonoLabel color={brand.orange}>The car ride home</MonoLabel>
        <T style={{ color: brand.offWhite, marginTop: 8, lineHeight: 23 }}>
          {`This week ${child} is learning `}
          <Text style={{ fontFamily: fonts.bodyMedium }}>{mod.title}</Text>
          {`. Instead of "${talk.instead}", try:`}
        </T>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 22, lineHeight: 28, color: brand.offWhite, marginTop: 10 }}>{`"${talk.ask}"`}</Text>
      </Panel>

      <Panel onPress={() => router.push(`/module/${week}`)}>
        <Row>
          <View style={{ flex: 1 }}>
            <T kind="strong">{`What ${child} is learning: Module ${week}`}</T>
            <T kind="mute" style={{ fontSize: 13 }}>{mod.summary}</T>
          </View>
          <Text style={{ fontSize: 18, color: p.mute }}>›</Text>
        </Row>
      </Panel>

      <Row style={{ marginTop: 10, alignItems: 'flex-start' }}>
        <Text style={{ fontSize: 16, color: p.mute }}>🔒</Text>
        <T kind="mute" style={{ flex: 1, fontSize: 13 }}>{`You see progress and points. ${child}'s journal, worksheet answers and self-talk notes stay private to ${child}.`}</T>
      </Row>
    </Screen>
  );
}
