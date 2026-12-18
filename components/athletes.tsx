import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';

import { T, usePalette } from '@/components/ui';
import { Athlete, initials, needsCheckIn, status } from '@/lib/team';
import { brand, fonts } from '@/lib/theme';

// Coach dashboard pieces: rounded dark panels, mono labels, orange for anything that needs the coach.

const avatarColors = ['#3B4A6B', '#6B4E3B', '#3B6B5A', '#5A3B6B', '#6B3B4A', '#4A5A3B'];

export function Panel({ children, style, onPress, tone = 'dark' }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: 'dark' | 'light' | 'alert' }) {
  const p = usePalette();
  const box: StyleProp<ViewStyle> = [
    { borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1 },
    tone === 'light' ? { backgroundColor: brand.offWhite, borderColor: brand.offWhite } : { backgroundColor: p.card, borderColor: tone === 'alert' ? brand.orange : p.card },
    style,
  ];
  if (!onPress) return <View style={box}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [box, pressed && { opacity: 0.75 }]}>
      {children}
    </Pressable>
  );
}

export function MonoLabel({ children, color, style }: { children: ReactNode; color?: string; style?: StyleProp<ViewStyle> }) {
  const p = usePalette();
  return (
    <View style={style}>
      <Text style={{ fontFamily: fonts.mono, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: color ?? p.mute }}>{children}</Text>
    </View>
  );
}

export function Stat({ label, value, of, delta }: { label: string; value: string; of?: string; delta?: string }) {
  const p = usePalette();
  return (
    <Panel style={{ flex: 1, marginBottom: 0 }}>
      <T kind="mute" style={{ fontSize: 12 }}>{label}</T>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 24, color: p.ink, marginTop: 4 }}>
        {value}
        {of ? <Text style={{ fontSize: 14, color: p.mute }}>{`/${of}`}</Text> : null}
        {delta ? <Text style={{ fontSize: 12, color: brand.volt }}>{`  ▲${delta}`}</Text> : null}
      </Text>
    </Panel>
  );
}

export function Avatar({ name, i = 0, size = 36 }: { name: string; i?: number; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: avatarColors[i % avatarColors.length], alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: size * 0.36, color: brand.offWhite }}>{initials(name)}</Text>
    </View>
  );
}

export function SmallButton({ title, onPress, done }: { title: string; onPress: () => void; done?: boolean }) {
  const p = usePalette();
  return (
    <Pressable onPress={onPress} disabled={done} accessibilityRole="button" style={{ borderWidth: 1, borderColor: done ? p.line : p.ink, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 }}>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 14, color: done ? p.mute : p.ink }}>{title}</Text>
    </Pressable>
  );
}

// Eight cells, one per module: volt = done, blue = in progress, empty = not started.
export function ModuleStrip({ progress }: { progress: number[] }) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }} accessibilityLabel={`${progress.filter((x) => x >= 100).length} of 8 modules done`}>
      {progress.map((pct, i) => (
        <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: p.line, overflow: 'hidden' }}>
          <View style={{ width: `${Math.min(100, pct)}%`, height: '100%', backgroundColor: pct >= 100 ? brand.volt : brand.orange }} />
        </View>
      ))}
    </View>
  );
}

export function RosterRow({ a, i, nudged, onNudge, showStrip }: { a: Athlete; i: number; nudged?: boolean; onNudge?: () => void; showStrip?: boolean }) {
  const p = usePalette();
  const st = status(a);
  const alert = needsCheckIn(a);
  return (
    <Panel tone={alert ? 'alert' : 'dark'} onPress={() => router.push({ pathname: '/athlete/[id]', params: { id: a.id } })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={a.name} i={i} />
        <View style={{ flex: 1 }}>
          <T kind="strong">{a.name}</T>
          <T style={{ fontSize: 13, color: st.alert ? brand.orange : p.mute }}>{st.text}</T>
        </View>
        {alert && onNudge ? <SmallButton title={nudged ? 'Sent' : 'Nudge'} done={nudged} onPress={onNudge} /> : <MonoLabel>{`${a.checkIns}/7 days`}</MonoLabel>}
      </View>
      {showStrip ? (
        <View style={{ marginTop: 10, marginLeft: 48 }}>
          <ModuleStrip progress={a.progress} />
        </View>
      ) : null}
    </Panel>
  );
}
