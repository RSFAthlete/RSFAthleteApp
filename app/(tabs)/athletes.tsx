import { useState } from 'react';
import { Text, View } from 'react-native';

import { MonoLabel, Panel, RosterRow } from '@/components/athletes';
import { Row, Screen, Segmented, T, usePalette } from '@/components/ui';
import { partner as partnerInfo } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { byNeed, finishedModule, needsCheckIn, overall, roster, team } from '@/lib/team';
import { brand, fonts } from '@/lib/theme';

type Filter = 'all' | 'nudge' | 'done';

export default function Athletes() {
  const p = usePalette();
  const { partner } = useStore();
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<'need' | 'progress' | 'name'>('need');
  const [nudged, setNudged] = useState<string[]>([]);

  const list = roster
    .filter((a) => (filter === 'nudge' ? needsCheckIn(a) : filter === 'done' ? overall(a) === 100 : true))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'progress' ? overall(b) - overall(a) : byNeed(a, b)));

  return (
    <Screen>
      <MonoLabel>{partner ? `Partner coach · ${partnerInfo.business}` : `Coach · ${team.name}`}</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 14 }}>{partner ? 'Clients' : 'Roster'}</Text>

      <Panel>
        <Row style={{ marginBottom: 10 }}>
          <T kind="strong" style={{ flex: 1 }}>Finished each module</T>
          <T kind="mute" style={{ fontSize: 12 }}>{`of ${roster.length}`}</T>
        </Row>
        <Row style={{ alignItems: 'flex-end', gap: 6, height: 96 }}>
          {Array.from({ length: 8 }, (_, i) => {
            const n = finishedModule(i + 1);
            return (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <T kind="mute" style={{ fontSize: 11 }}>{String(n)}</T>
                <View style={{ width: '100%', height: Math.max(4, (n / roster.length) * 56), borderRadius: 4, backgroundColor: i + 1 === team.week ? brand.orange : n === roster.length ? brand.volt : p.line }} />
                <MonoLabel>{`M${i + 1}`}</MonoLabel>
              </View>
            );
          })}
        </Row>
      </Panel>

      <View style={{ marginTop: 6 }}>
        <Segmented<Filter>
          options={[
            ['all', `All ${roster.length}`],
            ['nudge', `Nudge ${roster.filter(needsCheckIn).length}`],
            ['done', 'Finished'],
          ]}
          value={filter}
          onChange={setFilter}
        />
        <Segmented
          options={[
            ['need', 'Needs nudge'],
            ['progress', 'Progress'],
            ['name', 'Name'],
          ]}
          value={sort}
          onChange={setSort}
        />
      </View>

      {list.length ? (
        list.map((a) => <RosterRow key={a.id} a={a} i={roster.indexOf(a)} showStrip nudged={nudged.includes(a.id)} onNudge={() => setNudged([...nudged, a.id])} />)
      ) : (
        <T kind="mute">No athletes here yet.</T>
      )}
      <T kind="mute" style={{ fontSize: 12, marginTop: 6 }}>{partner ? 'Sample clients. You see progress and check-ins, never their journals.' : 'Sample roster. Real athletes appear when they join your team with its invite code.'}</T>
    </Screen>
  );
}
