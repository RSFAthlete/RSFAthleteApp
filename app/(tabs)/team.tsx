import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';

import { Button, Input, Row, Segmented, T, usePalette } from '@/components/ui';
import { Avatar, MonoLabel, Panel, Pill, Ring } from '@/components/athletes';
import { dayKey, useStore } from '@/lib/store';
import { finishedModule, roster, team, teamEffort } from '@/lib/team';
import { brand, fonts } from '@/lib/theme';

// Group messaging. Moves to Supabase Realtime (messages table) with report/block before launch.
export default function Team() {
  const { role } = useStore();
  const [view, setView] = useState<'squad' | 'chat'>(role === 'coach' ? 'chat' : 'squad');
  const p = usePalette();
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <MonoLabel>{`${team.name}`}</MonoLabel>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 10 }}>Team</Text>
        <Segmented options={[['squad', 'Squad'], ['chat', 'Messages']]} value={view} onChange={setView} />
      </View>
      {view === 'squad' ? <Squad /> : <Chat />}
    </View>
  );
}

function Squad() {
  const p = usePalette();
  const { name, checkIns } = useStore();
  const [sent, setSent] = useState(false);
  const me = name || 'Jordan Miles';
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const mine = checkIns.filter((d) => d >= dayKey(weekStart)).length;
  // Leaderboard by check-ins this week: effort, not talent.
  const board = roster.map((a) => ({ id: a.id, name: a.name, days: a.name === me ? mine : a.checkIns, you: a.name === me })).sort((a, b) => b.days - a.days);
  const effort = teamEffort();

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 32 }}>
      <Panel>
        <Row style={{ gap: 16 }}>
          <Ring pct={effort} size={104} label={`${effort}%`} sub="Effort" />
          <View style={{ flex: 1 }}>
            <T kind="strong" style={{ fontSize: 18 }}>Weekly team effort</T>
            <T kind="mute" style={{ fontSize: 13, marginTop: 4 }}>{`${finishedModule(team.week)} of ${roster.length} finished Module ${String(team.week).padStart(2, '0')} · ${roster.reduce((s, a) => s + a.checkIns, 0)} of ${roster.length * 7} check-ins`}</T>
            <MonoLabel color={brand.volt} style={{ marginTop: 8 }}>{`Coach's goal: ${team.goal} → ${team.reward}`}</MonoLabel>
          </View>
        </Row>
      </Panel>

      <Row style={{ marginTop: 10, marginBottom: 8 }}>
        <T kind="strong" style={{ flex: 1, fontSize: 18 }}>Check-ins this week</T>
        <T kind="mute" style={{ fontSize: 13 }}>Effort, not talent</T>
      </Row>
      {board.slice(0, 6).map((a, i) => (
        <Panel key={a.id} tone={a.you ? 'alert' : 'dark'} style={{ paddingVertical: 10 }}>
          <Row>
            <Text style={{ width: 18, fontFamily: fonts.mono, color: i === 0 ? brand.orange : p.mute }}>{String(i + 1)}</Text>
            <Avatar name={a.name} i={roster.findIndex((r) => r.id === a.id)} size={32} />
            <T kind="strong" style={{ flex: 1 }}>{a.you ? 'You' : a.name}</T>
            <T kind="strong">{`${a.days}/7 days`}</T>
          </Row>
        </Panel>
      ))}

      <T kind="strong" style={{ fontSize: 18, marginTop: 10, marginBottom: 8 }}>Locker room</T>
      <Panel tone="light">
        <Row style={{ marginBottom: 8 }}>
          <View style={{ backgroundColor: brand.orange, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
            <MonoLabel color={brand.black}>Coach shoutout</MonoLabel>
          </View>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#5E5E5B' }}>Coach Davis · 1h</Text>
        </Row>
        <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: brand.black }}>
          {'Best reset of the week: '}
          <Text style={{ fontFamily: fonts.bodyMedium }}>Maya</Text>
          {' after the missed header. Next play, clean finish. +100 pts'}
        </Text>
      </Panel>
      <Panel>
        <T>
          {'Sam B. earned the '}
          <Text style={{ color: brand.volt, fontFamily: fonts.bodyMedium }}>Self Talk</Text>
          {' badge'}
        </T>
        <Row style={{ marginTop: 10 }}>
          <Pill>
            <Text style={{ color: brand.orange }}>{'🔥'}</Text>
            <Text style={{ fontFamily: fonts.bodyMedium, color: p.ink }}>14</Text>
          </Pill>
          <Pressable onPress={() => setSent(true)} accessibilityRole="button">
            <Pill>{sent ? 'Sent!' : 'Send a "Next play"'}</Pill>
          </Pressable>
        </Row>
      </Panel>
    </ScrollView>
  );
}

function Chat() {
  const { teamChat, sendTeamMessage } = useStore();
  const [group, setGroup] = useState<'varsity' | 'jv'>('varsity');
  const [text, setText] = useState('');
  const scroller = useRef<ScrollViewInstance>(null);
  const p = usePalette();

  const send = () => {
    const t = text.trim();
    if (!t) return;
    sendTeamMessage(t);
    setText('');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: p.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingHorizontal: 16 }}>
        <Segmented options={[['varsity', 'Varsity Soccer'], ['jv', 'JV Soccer']]} value={group} onChange={setGroup} />
      </View>
      <ScrollView ref={scroller} contentContainerStyle={{ padding: 16, gap: 8 }} onContentSizeChange={() => scroller.current?.scrollToEnd()}>
        {(group === 'varsity' ? teamChat : []).map((m, i) => (
          <Bubble key={i} mine={m.mine} from={m.from} text={m.text} />
        ))}
      </ScrollView>
      <Row style={{ padding: 16 }}>
        <Input value={text} onChangeText={setText} placeholder="Message the team" onSubmitEditing={send} returnKeyType="send" />
        <Button title="Send" onPress={send} />
      </Row>
    </KeyboardAvoidingView>
  );
}

export function Bubble({ mine, from, text }: { mine?: boolean; from?: string; text: string }) {
  const p = usePalette();
  return (
    <View style={[s.bubble, mine ? s.mine : [s.theirs, { backgroundColor: p.card, borderColor: p.line }]]}>
      {!mine && from ? <Text style={[s.from, { color: p.mute }]}>{from}</Text> : null}
      <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: mine ? brand.black : p.ink }}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  bubble: { maxWidth: '82%', paddingHorizontal: 12, paddingVertical: 9, borderRadius: 16, borderWidth: 1 },
  mine: { alignSelf: 'flex-end', backgroundColor: brand.orange, borderColor: brand.orange, borderBottomRightRadius: 3 },
  theirs: { alignSelf: 'flex-start', borderBottomLeftRadius: 3 },
  from: { fontFamily: fonts.mono, fontSize: 11, textTransform: 'uppercase', marginBottom: 2 },
});
