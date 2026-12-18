import { Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Chip, Input, Screen, T, usePalette } from '@/components/ui';
import { modules, videoUrl } from '@/lib/data';
import { worksheets } from '@/lib/worksheets';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const m = modules.find((x) => String(x.id) === id);
  const { progress, setProgress } = useStore();
  const [reflection, setReflection] = useState('');
  const [checks, setChecks] = useState<Record<number, boolean>>({});
  const p = usePalette();

  if (!m) return <Screen><T>Module not found.</T></Screen>;
  const w = worksheets[m.id];
  const done = (progress[m.id] ?? 0) >= 100;
  const soon = (what: string) => Alert.alert(`${what} coming soon`, 'This will be added once the files are uploaded.');

  return (
    <Screen>
      <Stack.Screen options={{ title: `Module ${m.id}` }} />
      <T kind="kicker" style={{ color: brand.orange }}>{`Week ${m.id} >>`}</T>
      <T kind="h" style={{ marginTop: 4 }}>{m.title}</T>
      <T kind="mute" style={{ marginTop: 4, marginBottom: 12 }}>{w ? w.learn : m.summary}</T>

      {w ? (
        <View style={s.cue}>
          <T kind="label" style={{ color: '#3c3f17' }}>Your cue. Your coach says it too.</T>
          <Text style={s.cueText}>{w.cue}</Text>
        </View>
      ) : null}

      {/* TODO: once videos are on Vimeo, play inline with a WebView embed and mark progress on the player's "ended" event. */}
      <Pressable onPress={() => WebBrowser.openBrowserAsync(videoUrl(m))} style={s.video} accessibilityRole="button" accessibilityLabel={`Play ${m.title} video`}>
        <View style={s.play}><Text style={{ fontSize: 24, color: brand.black }}>▶</Text></View>
        <Text style={s.videoTag}>RSF / ATHLETE</Text>
      </Pressable>

      <View style={s.media}>
        <Tile label="Video" meta="Watch" onPress={() => WebBrowser.openBrowserAsync(videoUrl(m))} border={p.line} bg={p.card} />
        <Tile label="Podcast" meta="Soon" onPress={() => (m.podcastUrl ? WebBrowser.openBrowserAsync(m.podcastUrl) : soon('Podcast'))} border={p.line} bg={p.card} />
        <Tile label="PDF" meta="Workbook" onPress={() => (m.pdfUrl ? WebBrowser.openBrowserAsync(m.pdfUrl) : soon('PDF workbook'))} border={p.line} bg={p.card} />
      </View>

      {w && w.steps.length ? (
        <Card>
          <T kind="label" style={{ marginBottom: 8 }}>The skill</T>
          {w.steps.map(([label, text]) => (
            <View key={label} style={{ flexDirection: 'row', gap: 10, marginBottom: 8 }}>
              <T style={{ fontFamily: fonts.monoBold, color: brand.orange, width: 104, fontSize: 13 }}>{label}</T>
              <T style={{ flex: 1 }}>{text}</T>
            </View>
          ))}
        </Card>
      ) : null}

      {w ? (
        <Card>
          <T kind="label" style={{ marginBottom: 2 }}>{w.worksheet}</T>
          <T kind="mute" style={{ marginBottom: 8 }}>What to do</T>
          {w.how.map((h, n) => (
            <View key={h} style={{ flexDirection: 'row', gap: 10, marginBottom: 6 }}>
              <View style={s.stepNum}><Text style={s.stepNumText}>{n + 1}</Text></View>
              <T style={{ flex: 1 }}>{h}</T>
            </View>
          ))}
          <Input value={reflection} onChangeText={setReflection} multiline placeholder="Write it here" accessibilityLabel="Worksheet answer" style={{ marginTop: 8 }} />
        </Card>
      ) : null}

      {w ? (
        <Card>
          <T kind="label" style={{ marginBottom: 2 }}>30-second check-in</T>
          <T kind="mute" style={{ marginBottom: 8 }}>Tap each one that was true this week.</T>
          {w.checkIn.map((c, n) => {
            const on = !!checks[n];
            return (
              <Pressable key={c} onPress={() => setChecks({ ...checks, [n]: !on })} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                style={[s.check, { borderColor: on ? brand.volt : p.line, backgroundColor: on ? brand.volt : 'transparent' }]}>
                <Text style={[s.box, { color: on ? brand.black : p.mute }]}>{on ? '✓' : '○'}</Text>
                <T style={{ flex: 1, color: on ? brand.black : p.ink }}>{c}</T>
              </Pressable>
            );
          })}
          <T kind="kicker" style={{ marginTop: 6, color: brand.orange }}>{w.quote}</T>
        </Card>
      ) : null}

      {done ? <Chip label="Completed" tone="done" /> : <Button title="Mark module complete" onPress={() => setProgress(m.id, 100)} />}
    </Screen>
  );
}

function Tile({ label, meta, onPress, border, bg }: { label: string; meta: string; onPress: () => void; border: string; bg: string }) {
  return (
    <Pressable onPress={onPress} style={[s.tile, { borderColor: border, backgroundColor: bg }]} accessibilityRole="button">
      <T kind="strong" style={{ fontSize: 14 }}>{label}</T>
      <T kind="mute">{meta}</T>
    </Pressable>
  );
}

const s = StyleSheet.create({
  video: { aspectRatio: 16 / 9, backgroundColor: '#2c4a57', alignItems: 'center', justifyContent: 'center' },
  play: { width: 60, height: 60, borderRadius: 30, backgroundColor: brand.volt, alignItems: 'center', justifyContent: 'center' },
  videoTag: { position: 'absolute', left: 12, bottom: 10, fontFamily: fonts.mono, fontSize: 11, color: brand.volt },
  media: { flexDirection: 'row', gap: 8, marginVertical: 12 },
  cue: { backgroundColor: brand.volt, padding: 14, marginBottom: 12 },
  cueText: { fontFamily: fonts.monoBold, fontSize: 22, lineHeight: 26, color: brand.black, textTransform: 'uppercase', marginTop: 4 },
  stepNum: { width: 24, height: 24, backgroundColor: brand.black, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontFamily: fonts.monoBold, color: brand.volt, fontSize: 13 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, padding: 10, marginBottom: 6, minHeight: 44 },
  box: { fontFamily: fonts.monoBold, fontSize: 16, width: 18 },
  tile: { flex: 1, borderWidth: 1, minHeight: 72, alignItems: 'center', justifyContent: 'center', gap: 4 },
});
