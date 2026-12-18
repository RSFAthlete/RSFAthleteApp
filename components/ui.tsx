import { ReactNode } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

import { brand, colors, fonts, glass, Palette, radius, skyFor } from '@/lib/theme';

// The app uses the dark look everywhere (Matt's reference screens). Light palette kept for printouts and later options.
export function useScheme(): 'light' | 'dark' {
  return 'dark';
}

export function usePalette(): Palette {
  return colors[useScheme()];
}

// Official RSF /Athlete logo (light version: the letters are cut out, so the dark background shows through).
const logoBox = require('@/assets/images/rsf-logo.png');
const logoTag = require('@/assets/images/rsf-logo-tag.png');

export function Logo({ size = 20, tagline = false }: { size?: number; tagline?: boolean }) {
  const height = tagline ? size * 2.6 : size * 1.7;
  return (
    <Image
      source={tagline ? logoTag : logoBox}
      accessibilityLabel={tagline ? 'RSF Athlete, mental performance system' : 'RSF Athlete'}
      style={{ height, width: height * (tagline ? 2296 / 557 : 2296 / 436) }}
      resizeMode="contain"
    />
  );
}

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const p = usePalette();
  const bg = { backgroundColor: p.bg, backgroundImage: skyFor().gradient } as ViewStyle;
  if (!scroll) return <View style={[{ flex: 1, padding: 16, paddingBottom: 110 }, bg]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.bg }} contentContainerStyle={[{ flexGrow: 1, padding: 18, paddingBottom: 120 }, bg]}>
      {children}
    </ScrollView>
  );
}

export function T({ children, style, kind = 'body' }: { children: ReactNode; style?: StyleProp<TextStyle>; kind?: 'body' | 'mute' | 'strong' | 'h' | 'kicker' | 'label' }) {
  const p = usePalette();
  const styles: Record<string, TextStyle> = {
    body: { fontFamily: fonts.body, fontSize: 16, color: p.ink, lineHeight: 22 },
    mute: { fontFamily: fonts.body, fontSize: 14, color: p.mute, lineHeight: 20 },
    strong: { fontFamily: fonts.bodyMedium, fontSize: 16, color: p.ink },
    h: { fontFamily: fonts.bodyMedium, fontSize: 28, color: p.ink },
    kicker: { fontFamily: fonts.accent, fontSize: 13, color: p.ink, textTransform: 'uppercase' },
    label: { fontFamily: fonts.mono, fontSize: 12, color: p.ink, textTransform: 'uppercase', letterSpacing: 0.5 },
  };
  return <Text style={[styles[kind], style]}>{children}</Text>;
}

export function Section({ title }: { title: string }) {
  return (
    <T kind="label" style={{ marginTop: 20, marginBottom: 8 }}>
      <Text style={{ color: brand.orange }}>{'>> '}</Text>
      {title}
    </T>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const p = usePalette();
  const box = [s.card, { backgroundColor: p.card, borderColor: p.line }, glass, style];
  if (!onPress) return <View style={box}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [box, pressed && { opacity: 0.7 }]} accessibilityRole="button">
      {children}
    </Pressable>
  );
}

export function Hero({ kicker, title, children }: { kicker?: string; title: string; children?: ReactNode }) {
  return (
    <View style={s.hero}>
      <Text style={s.asterisk} accessible={false}>✱</Text>
      {kicker ? <T kind="kicker" style={{ color: brand.black, marginBottom: 8 }}>{kicker}</T> : null}
      <Text style={s.heroTitle}>{title}</Text>
      {children}
    </View>
  );
}

export function Bar({ pct, onBlue }: { pct: number; onBlue?: boolean }) {
  return (
    <View style={[s.bar, { backgroundColor: onBlue ? 'rgba(33,33,32,0.22)' : 'rgba(127,127,127,0.22)' }]}>
      <View style={{ width: `${Math.max(0, Math.min(100, pct))}%`, height: '100%', backgroundColor: brand.orange }} />
    </View>
  );
}

export function Button({ title, onPress, variant = 'solid', style, disabled }: { title: string; onPress: () => void; variant?: 'solid' | 'ghost' | 'volt'; style?: StyleProp<ViewStyle>; disabled?: boolean }) {
  const p = usePalette();
  const bg = variant === 'solid' ? brand.orange : variant === 'volt' ? brand.volt : 'transparent';
  const fg = variant === 'solid' ? brand.black : variant === 'volt' ? brand.black : p.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [s.btn, { backgroundColor: bg, borderColor: variant === 'ghost' ? p.ink : bg, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 }, style]}>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 16, color: fg }}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, tone = 'plain' }: { label: string; tone?: 'plain' | 'done' | 'new' }) {
  const p = usePalette();
  const bg = tone === 'done' ? brand.volt : tone === 'new' ? brand.orange : p.line;
  const fg = tone === 'done' ? brand.black : tone === 'new' ? brand.white : p.ink;
  return <Text style={[s.chip, { backgroundColor: bg, color: fg }]}>{label}</Text>;
}

export function NumBox({ children, done }: { children: ReactNode; done?: boolean }) {
  return (
    <View style={[s.num, { backgroundColor: done ? brand.volt : brand.orange }]}>
      {typeof children === 'string' || typeof children === 'number' ? <Text style={s.numText}>{children}</Text> : children}
    </View>
  );
}

export function Input(props: TextInputProps) {
  const p = usePalette();
  return (
    <TextInput
      placeholderTextColor={p.mute}
      {...props}
      style={[s.input, { borderColor: p.line, backgroundColor: p.card, color: p.ink }, props.multiline && { minHeight: 80, paddingTop: 10, textAlignVertical: 'top' }, props.style]}
    />
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]}>{children}</View>;
}

export function Segmented<K extends string>({ options, value, onChange }: { options: [K, string][]; value: K; onChange: (k: K) => void }) {
  const p = usePalette();
  return (
    <View style={[s.seg, { borderColor: p.line }]}>
      {options.map(([k, label]) => (
        <Pressable key={k} onPress={() => onChange(k)} style={[s.segBtn, value === k && { backgroundColor: p.ink }]} accessibilityRole="tab" accessibilityState={{ selected: value === k }}>
          <Text style={{ fontFamily: fonts.mono, fontSize: 12, textTransform: 'uppercase', color: value === k ? p.bg : p.mute }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.card, padding: 18, marginBottom: 12 },
  hero: { backgroundColor: brand.offWhite, borderRadius: 14, padding: 18, marginBottom: 14, overflow: 'hidden' },
  heroTitle: { fontFamily: fonts.bodyMedium, fontSize: 26, lineHeight: 30, color: brand.black, maxWidth: '80%' },
  asterisk: { position: 'absolute', right: -4, top: -20, fontSize: 110, color: brand.orange, opacity: 0.9, fontFamily: fonts.wordmark },
  bar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  btn: { minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center', borderRadius: 12, borderWidth: 1 },
  chip: { fontFamily: fonts.mono, fontSize: 11, textTransform: 'uppercase', paddingHorizontal: 8, paddingVertical: 3, overflow: 'hidden' },
  num: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.monoBold, fontSize: 18, color: brand.black },
  input: { minHeight: 44, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 16, fontFamily: fonts.body, flex: 1 },
  seg: { flexDirection: 'row', borderWidth: 1, borderRadius: 12, padding: 3, gap: 3, marginBottom: 12 },
  segBtn: { flex: 1, minHeight: 38, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
