import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { openLink } from '@/lib/links';
import { BigButton, MonoLabel, Panel } from '@/components/athletes';
import { Input, Row, Screen, T, usePalette } from '@/components/ui';
import { modules, worksheetsPdf } from '@/lib/data';
import { dayKey, useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';
import { worksheets } from '@/lib/worksheets';

// Online journal: one entry per day plus the module worksheets. Private to the athlete:
// coaches and parents see progress, never this text.
const prompts = [
  'What went well today, and why?',
  'What was one mistake, and what was your next play?',
  'When did you use your cue today?',
  'What is one thing you will improve tomorrow?',
  'What did you do today to get ready?',
  'What did you say to yourself when it got hard?',
];

export default function Journal() {
  const p = usePalette();
  const { journal, setJournal, entries, progress } = useStore();
  const [view, setView] = useState<'journal' | 'worksheets'>('journal');
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return d;
  });
  const [day, setDay] = useState(dayKey());
  const [prompt, setPrompt] = useState(0);
  const sel = days.find((d) => dayKey(d) === day) ?? new Date();
  const written = Object.values(journal).filter((t) => t.trim()).length;

  return (
    <Screen>
      <MonoLabel>Private to you</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 12 }}>Journal</Text>

      <Row style={{ gap: 8, marginBottom: 12 }}>
        {(['journal', 'worksheets'] as const).map((k) => (
          <Pressable key={k} onPress={() => setView(k)} accessibilityRole="tab" accessibilityState={{ selected: view === k }}
            style={{ flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: 'center', backgroundColor: view === k ? p.ink : p.card }}>
            <Text style={{ fontFamily: fonts.bodyMedium, color: view === k ? p.bg : p.mute }}>{k === 'journal' ? 'Daily journal' : 'Worksheets'}</Text>
          </Pressable>
        ))}
      </Row>

      {view === 'journal' ? (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: 10 }}
            ref={(r) => { r?.scrollToEnd({ animated: false }); }}>
            {days.map((d) => {
              const k = dayKey(d);
              const on = k === day;
              const has = !!journal[k]?.trim();
              return (
                <Pressable key={k} onPress={() => setDay(k)} accessibilityRole="button" accessibilityLabel={d.toDateString()}
                  style={{ width: 48, paddingVertical: 8, borderRadius: 12, alignItems: 'center', backgroundColor: on ? brand.orange : p.card }}>
                  <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 17, color: on ? brand.black : p.ink }}>{String(d.getDate())}</Text>
                  <Text style={{ fontFamily: fonts.mono, fontSize: 10, color: on ? brand.black : p.mute, textTransform: 'uppercase' }}>{d.toLocaleDateString('en-US', { weekday: 'short' })}</Text>
                  <View style={{ width: 5, height: 5, borderRadius: 3, marginTop: 4, backgroundColor: has ? (on ? brand.black : brand.volt) : 'transparent' }} />
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 18, color: p.ink, textAlign: 'center', marginTop: 6 }}>
            {sel.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
          </Text>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 22, color: p.ink, textAlign: 'center', marginVertical: 12 }}>{prompts[prompt]}</Text>

          <Panel style={{ paddingVertical: 10 }}>
            <Row>
              <T kind="mute" style={{ flex: 1 }}>Not sure what to write about?</T>
              <Pressable onPress={() => setPrompt((prompt + 1) % prompts.length)} accessibilityRole="button"
                style={{ flexDirection: 'row', gap: 6, alignItems: 'center', borderWidth: 1, borderColor: p.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}>
                <Text style={{ color: brand.orange }}>✱</Text>
                <Text style={{ fontFamily: fonts.bodyMedium, color: p.ink }}>Suggest</Text>
              </Pressable>
            </Row>
          </Panel>

          <Input value={journal[day] ?? ''} onChangeText={(t) => setJournal(day, t)} multiline placeholder="Start writing..." accessibilityLabel="Journal entry" style={{ minHeight: 200, borderRadius: 14 }} />
          <T kind="mute" style={{ fontSize: 12, marginTop: 8 }}>{`Saved automatically · ${written} ${written === 1 ? 'entry' : 'entries'} so far. Coaches and parents never see your journal.`}</T>
        </>
      ) : (
        <>
          <Panel onPress={() => router.push('/review')} tone="light">
            <MonoLabel color={brand.orange}>{`Year in Review · ${new Date().getFullYear()}`}</MonoLabel>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 20, color: brand.black, marginTop: 4 }}>{'See how you grew this year  ›'}</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#5E5E5B', marginTop: 2 }}>Every worksheet you submit, typed or photo, builds your review.</Text>
          </Panel>
          {modules.map((m) => {
            const ws = worksheets[m.id];
            const mine = entries.filter((e) => e.module === m.id);
            const a = mine.length ? `Submitted ${mine.length} ${mine.length === 1 ? 'time' : 'times'} · last ${new Date(mine[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}${mine[0].source === 'photo' ? ' · photo' : ''}` : '';
            const open = (progress[m.id] ?? 0) > 0 || m.id === 1;
            return (
              <Panel key={m.id} onPress={() => router.push(`/module/${m.id}`)} style={{ opacity: open ? 1 : 0.5 }}>
                <Row>
                  <View style={{ flex: 1 }}>
                    <MonoLabel color={a ? brand.volt : p.mute}>{`Module ${m.id} · ${a ? 'Submitted' : 'Not started'}`}</MonoLabel>
                    <T kind="strong" style={{ marginTop: 4 }}>{ws?.worksheet ?? m.title}</T>
                    {a ? <T kind="mute" style={{ fontSize: 13, marginTop: 2 }}>{a.length > 70 ? a.slice(0, 70) + '…' : a}</T> : null}
                  </View>
                  <Text style={{ fontSize: 18, color: p.mute }}>›</Text>
                </Row>
              </Panel>
            );
          })}
          <BigButton title="Printable worksheets (PDF)" tone="plain" onPress={() => openLink(worksheetsPdf)} style={{ borderWidth: 1, borderColor: p.line, marginTop: 4 }} />
        </>
      )}
    </Screen>
  );
}
