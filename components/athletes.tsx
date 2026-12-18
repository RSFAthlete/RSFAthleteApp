import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, StyleProp, Text, View, ViewStyle } from 'react-native';

import { T, usePalette } from '@/components/ui';
import { Athlete, initials, needsCheckIn, status } from '@/lib/team';
import { brand, fonts, glass, radius } from '@/lib/theme';

// Coach dashboard pieces: rounded dark panels, mono labels, orange for anything that needs the coach.

const avatarColors = ['#3B4A6B', '#6B4E3B', '#3B6B5A', '#5A3B6B', '#6B3B4A', '#4A5A3B'];

export function Panel({ children, style, onPress, tone = 'dark' }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: 'dark' | 'light' | 'alert' }) {
  const p = usePalette();
  const box: StyleProp<ViewStyle> = [
    { borderRadius: radius.card, padding: 18, marginBottom: 12, borderWidth: 1 },
    tone === 'light' ? { backgroundColor: 'rgba(246,248,245,0.94)', borderColor: 'rgba(255,255,255,0.6)' } : [{ backgroundColor: p.card, borderColor: tone === 'alert' ? brand.orange : p.line }, glass],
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

// Progress ring drawn from short ticks, so it needs no SVG library.
export function Ring({ pct, size = 120, label, sub }: { pct: number; size?: number; label: string; sub?: string }) {
  const p = usePalette();
  const n = 48;
  const r = size / 2 - 5;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={`${label} ${sub ?? ''}`}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * 2 * Math.PI - Math.PI / 2;
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              width: 3,
              height: 9,
              borderRadius: 2,
              left: size / 2 + r * Math.cos(a) - 1.5,
              top: size / 2 + r * Math.sin(a) - 4.5,
              backgroundColor: i < Math.round((pct / 100) * n) ? brand.orange : p.line,
              transform: [{ rotate: `${(i / n) * 360}deg` }],
            }}
          />
        );
      })}
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: size * 0.24, color: p.ink }}>{label}</Text>
      {sub ? <MonoLabel>{sub}</MonoLabel> : null}
    </View>
  );
}

// Last five weeks of check-ins, Monday first. Ring = checked in, dot = missed, orange = today.
export function DotGrid({ days }: { days: string[] }) {
  const p = usePalette();
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - ((today.getDay() + 6) % 7) - 28); // Monday, four weeks back
  const weeks = Array.from({ length: 5 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const x = new Date(start);
      x.setDate(start.getDate() + w * 7 + d);
      return x;
    }),
  );
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => (
          <MonoLabel key={i} style={{ flex: 1, alignItems: 'center' }}>{l}</MonoLabel>
        ))}
      </View>
      {weeks.map((wk, w) => (
        <View key={w} style={{ flexDirection: 'row' }}>
          {wk.map((d, i) => {
            const k = key(d);
            const isToday = k === key(today);
            const future = d > today && !isToday;
            const done = days.includes(k);
            return (
              <View key={i} style={{ flex: 1, alignItems: 'center', height: 14, justifyContent: 'center' }}>
                {future ? null : done || isToday ? (
                  <View style={{ width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: isToday ? brand.orange : p.mute, backgroundColor: isToday && done ? brand.orange : 'transparent' }} />
                ) : (
                  <View style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: p.line }} />
                )}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: p.card, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 }}>
      {typeof children === 'string' ? <Text style={{ fontFamily: fonts.body, fontSize: 13, color: p.ink }}>{children}</Text> : children}
    </View>
  );
}

export function BigButton({ title, onPress, tone = 'orange', style }: { title: string; onPress: () => void; tone?: 'orange' | 'plain'; style?: StyleProp<ViewStyle> }) {
  const p = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [{ backgroundColor: tone === 'orange' ? brand.orange : p.card, borderRadius: radius.button, minHeight: 54, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, opacity: pressed ? 0.8 : 1 }, style]}>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 17, color: tone === 'orange' ? brand.black : p.ink }}>{title}</Text>
    </Pressable>
  );
}
