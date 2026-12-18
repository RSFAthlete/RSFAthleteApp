import { Text, View } from 'react-native';

import { MonoLabel, Panel } from '@/components/athletes';
import { usePalette } from '@/components/ui';
import { fonts } from '@/lib/theme';
import { athleteTip, describe, type Weather } from '@/lib/weather';

// Today's local weather with a one-line training tip, on athlete Home.
export function WeatherCard({ w }: { w: Weather | null }) {
  const p = usePalette();
  if (!w) {
    return (
      <Panel>
        <MonoLabel>Weather</MonoLabel>
        <Text style={{ fontFamily: fonts.body, fontSize: 14, color: p.mute, marginTop: 6 }}>Checking the weather near you…</Text>
      </Panel>
    );
  }
  const d = describe(w.code, w.isDay);
  return (
    <Panel>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Text style={{ fontSize: 40 }} accessibilityElementsHidden>{d.icon}</Text>
        <Text style={{ fontFamily: fonts.bodyLight, fontSize: 52, lineHeight: 56, color: p.ink }}>{`${w.temp}°`}</Text>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 16, color: p.ink }}>{d.label}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: p.mute, marginTop: 2 }}>{w.place ?? 'Near you'}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 13, color: p.mute, marginTop: 2 }}>{`H ${w.high}°  L ${w.low}°  ·  ${w.rain}% ${d.label === 'Snow' ? 'snow' : 'rain'}`}</Text>
        </View>
      </View>
      <View style={{ height: 1, backgroundColor: p.line, marginVertical: 12 }} />
      <Text style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: p.ink }}>{athleteTip(w)}</Text>
      {w.sample ? (
        <Text style={{ fontFamily: fonts.body, fontSize: 12, color: p.mute, marginTop: 6 }}>Sample. Allow location to see your local weather.</Text>
      ) : null}
    </Panel>
  );
}
