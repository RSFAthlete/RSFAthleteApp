import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Panel } from '@/components/athletes';
import { Input, Row, T, usePalette } from '@/components/ui';
import { askBot } from '@/lib/bot';
import { BotMsg, useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

// Daily briefing with the RSF Bot built in: ask about today's plan right on Home.
// Questions and answers also land in the RSF Bot chat, so the athlete can keep going there.
export function BriefingChat({ briefing, context, suggestions }: { briefing: string; context: string; suggestions: string[] }) {
  const p = usePalette();
  const { bot, setBot } = useStore();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<{ q: string; a: string } | null>(null);

  const ask = async (q: string) => {
    const t = q.trim();
    if (!t || busy) return;
    const next: BotMsg[] = [...bot.athlete, { role: 'user', content: t }];
    setBot('athlete', next);
    setText('');
    setBusy(true);
    setLast({ q: t, a: '' });
    try {
      const a = await askBot('athlete', next, { context, onText: (x) => setLast({ q: t, a: x }) });
      setLast({ q: t, a });
      setBot('athlete', [...next, { role: 'assistant', content: a }]);
    } catch {
      setLast({ q: t, a: 'Something went wrong. Try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel>
      <Pressable onPress={() => router.push('/bot')} accessibilityRole="link">
        <T kind="strong" style={{ fontSize: 18, marginBottom: 6 }}>{'Daily briefing  ›'}</T>
      </Pressable>
      <T style={{ color: p.mute, lineHeight: 24 }}>{briefing}</T>

      {last ? (
        <View style={{ marginTop: 12, gap: 8 }}>
          <View style={{ alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: brand.orange, borderRadius: 14, borderBottomRightRadius: 3, paddingHorizontal: 12, paddingVertical: 8 }}>
            <Text style={{ fontFamily: fonts.body, fontSize: 15, color: brand.black }}>{last.q}</Text>
          </View>
          <View style={{ alignSelf: 'flex-start', maxWidth: '92%', backgroundColor: p.bg, borderRadius: 14, borderBottomLeftRadius: 3, paddingHorizontal: 12, paddingVertical: 8 }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 10, color: brand.orange, textTransform: 'uppercase', marginBottom: 2 }}>RSF Bot</Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: p.ink }}>{last.a || 'Thinking…'}</Text>
          </View>
          {!busy ? (
            <Pressable onPress={() => router.push('/bot')} accessibilityRole="link" style={{ alignSelf: 'flex-start' }}>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: brand.orange }}>{'Keep talking in RSF Bot  ›'}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
          {suggestions.map((q) => (
            <Pressable key={q} onPress={() => ask(q)} accessibilityRole="button" style={{ borderWidth: 1, borderColor: p.line, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6 }}>
              <Text style={{ fontFamily: fonts.body, fontSize: 13, color: p.ink }}>{q}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <Row style={{ marginTop: 12 }}>
        <Input value={text} onChangeText={setText} placeholder="Ask about today..." onSubmitEditing={() => ask(text)} editable={!busy} accessibilityLabel="Ask the RSF Bot about today" returnKeyType="send" />
        <Pressable onPress={() => ask(text)} disabled={busy} accessibilityRole="button" accessibilityLabel="Ask"
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: busy ? p.line : brand.orange, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 18, color: brand.black }}>↑</Text>
        </Pressable>
      </Row>
    </Panel>
  );
}
