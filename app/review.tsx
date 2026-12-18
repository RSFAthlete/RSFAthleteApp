import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BigButton, MonoLabel, Panel, Stat } from '@/components/athletes';
import { Screen, T, usePalette } from '@/components/ui';
import { askBot } from '@/lib/bot';
import { buildReview, reviewContext, sampleYear } from '@/lib/review';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

// Year in Review: the athlete's year in RSF, by mental performance area, in their own words.
export default function YearInReview() {
  const p = usePalette();
  const { entries, checkIns, name } = useStore();
  const thin = new Set(entries.map((e) => e.module)).size < 4;
  const [sample, setSample] = useState(thin);
  const data = useMemo(() => (sample ? sampleYear() : { entries, checkIns }), [sample, entries, checkIns]);
  const r = useMemo(() => buildReview(data.entries, data.checkIns), [data]);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const first = (name || 'Jordan Miles').split(' ')[0];

  const writeNote = async () => {
    setBusy(true);
    setNote('');
    const text = await askBot('athlete', [{ role: 'user', content: `Write my year-in-review note. Use my numbers and my own words. Celebrate my effort and growth, name my strongest area and the area I grew most, and give me one thing to attack next season.` }], {
      context: reviewContext(r, first),
      onText: setNote,
    });
    setNote(text);
    setBusy(false);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Year in Review' }} />
      <MonoLabel color={brand.orange}>{`${first}'s year in RSF`}</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 64, lineHeight: 68, color: p.ink }}>{String(r.year)}</Text>
      <T kind="mute" style={{ marginBottom: 14 }}>Strength and conditioning for the mind. Here is the work you put in.</T>

      {thin || sample ? (
        <Pressable onPress={() => setSample(!sample)} accessibilityRole="switch" accessibilityState={{ checked: sample }}>
          <Panel tone="alert">
            <T kind="strong">{sample ? 'Showing a sample full year' : 'Showing your real entries'}</T>
            <T kind="mute" style={{ fontSize: 13 }}>
              {sample ? 'Your review fills in as you submit worksheets. Tap to see only your entries.' : 'Tap to see what a full year looks like.'}
            </T>
          </Panel>
        </Pressable>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
        <Stat label="Worksheets" value={String(r.entries)} />
        <Stat label="Check-in days" value={String(r.checkInDays)} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        <Stat label="Best streak" value={`${r.bestStreak}`} of="days" />
        <Stat label="Photo uploads" value={String(r.photos)} />
      </View>

      <Panel>
        <MonoLabel style={{ marginBottom: 4 }}>Your mental performance</MonoLabel>
        <T kind="mute" style={{ fontSize: 13, marginBottom: 12 }}>From your 30-second check-ins. The ▲ number is how much you grew since the start of the year.</T>
        {r.areas.map((a) => (
          <View key={a.id} style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <T kind="strong" style={{ flex: 1 }}>{a.name}</T>
              {a.delta ? <Text style={{ fontFamily: fonts.monoBold, fontSize: 12, color: a.delta > 0 ? brand.volt : p.mute, marginRight: 8 }}>{`${a.delta > 0 ? '▲ +' : '▼ '}${a.delta}`}</Text> : null}
              <Text style={{ fontFamily: fonts.monoBold, fontSize: 15, color: a.score === null ? p.mute : p.ink }}>{a.score === null ? '—' : String(a.score)}</Text>
            </View>
            <T kind="mute" style={{ fontSize: 12, marginBottom: 6 }}>{a.score === null ? `${a.blurb}. Not started yet.` : `${a.blurb} · ${a.count} ${a.count === 1 ? 'entry' : 'entries'}`}</T>
            <View style={{ height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
              <View style={{ width: `${a.score ?? 0}%`, height: '100%', borderRadius: 5, backgroundColor: brand.orange }} />
            </View>
          </View>
        ))}
      </Panel>

      {r.strongest || r.growth ? (
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
          {r.strongest ? (
            <Panel style={{ flex: 1, marginBottom: 0 }}>
              <MonoLabel color={brand.orange}>Strongest</MonoLabel>
              <T kind="strong" style={{ fontSize: 20, marginTop: 4 }}>{r.strongest.name}</T>
              <T kind="mute" style={{ fontSize: 13 }}>{r.strongest.blurb}</T>
            </Panel>
          ) : null}
          {r.growth ? (
            <Panel style={{ flex: 1, marginBottom: 0 }}>
              <MonoLabel color={brand.volt}>Most growth</MonoLabel>
              <T kind="strong" style={{ fontSize: 20, marginTop: 4 }}>{r.growth.name}</T>
              <T kind="mute" style={{ fontSize: 13 }}>{`Up ${r.growth.delta} points this year`}</T>
            </Panel>
          ) : null}
        </View>
      ) : null}

      <Panel>
        <MonoLabel style={{ marginBottom: 12 }}>Worksheets by month</MonoLabel>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 90 }}>
          {r.months.map((n, i) => {
            const max = Math.max(1, ...r.months);
            return (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <View style={{ width: '100%', height: Math.max(3, (n / max) * 70), borderRadius: 6, backgroundColor: n ? brand.orange : 'rgba(255,255,255,0.08)' }} />
                <Text style={{ fontFamily: fonts.mono, fontSize: 10, color: p.mute }}>{MONTHS[i]}</Text>
              </View>
            );
          })}
        </View>
      </Panel>

      {r.words.length ? (
        <Panel tone="light">
          <MonoLabel color="#5E5E5B" style={{ marginBottom: 8 }}>In your own words</MonoLabel>
          {r.words.map((w) => (
            <View key={w.label} style={{ marginBottom: 10 }}>
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: '#5E5E5B' }}>{w.label}</Text>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 17, color: brand.black }}>{`“${w.text}”`}</Text>
            </View>
          ))}
        </Panel>
      ) : null}

      <Panel>
        <MonoLabel color={brand.orange}>{"Your coach's note"}</MonoLabel>
        {note ? <T style={{ marginTop: 8, lineHeight: 23 }}>{note}</T> : <T kind="mute" style={{ marginTop: 6 }}>The RSF Bot reads your year and writes you a note: what you did well, where you grew, and one thing to attack next season.</T>}
        <BigButton title={busy ? 'Writing…' : note ? 'Write it again' : 'Write my note'} onPress={busy ? () => {} : writeNote} style={{ marginTop: 12 }} />
      </Panel>
      <T kind="mute" style={{ fontSize: 12 }}>Only you can see your answers. Your coach and parents see progress, not what you wrote.</T>
    </Screen>
  );
}
