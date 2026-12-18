import { Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { openLink } from '@/lib/links';
import { Button, Card, Chip, Screen, T, usePalette } from '@/components/ui';
import { OpenInDrive, VideoPlayer } from '@/components/VideoPlayer';
import { WorksheetForm } from '@/components/WorksheetForm';
import { modules, videoUrl, worksheetsPdf } from '@/lib/data';
import { worksheets } from '@/lib/worksheets';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const m = modules.find((x) => String(x.id) === id);
  const { progress, setProgress } = useStore();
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

      <VideoPlayer driveId={m.driveVideoId} file={m.videoFile} title={`Module ${m.id}: ${m.title}`} />
      <OpenInDrive driveId={m.driveVideoId} />

      <View style={s.media}>
        <Tile label="Video" meta="Watch" onPress={() => openLink(videoUrl(m))} border={p.line} bg={p.card} />
        <Tile label="Podcast" meta="Soon" onPress={() => (m.podcastUrl ? openLink(m.podcastUrl) : soon('Podcast'))} border={p.line} bg={p.card} />
        <Tile label="PDF" meta="Worksheet" onPress={() => openLink(m.pdfUrl ?? worksheetsPdf)} border={p.line} bg={p.card} />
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
        </Card>
      ) : null}

      {w ? <WorksheetForm module={m.id} /> : null}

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
  cue: { backgroundColor: brand.volt, padding: 16, marginBottom: 12, borderRadius: 20 },
  cueText: { fontFamily: fonts.monoBold, fontSize: 22, lineHeight: 26, color: brand.black, textTransform: 'uppercase', marginTop: 4 },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: brand.black, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontFamily: fonts.monoBold, color: brand.volt, fontSize: 13 },
  tile: { flex: 1, borderWidth: 1, borderRadius: 18, minHeight: 72, alignItems: 'center', justifyContent: 'center', gap: 4 },
});
