import { Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Avatar, MonoLabel, Panel, Stat } from '@/components/athletes';
import { Row, Screen, T, usePalette } from '@/components/ui';
import { findCode, INDIVIDUAL_PRICE, money, priceWithCode, sampleSales, TEAM_MIN } from '@/lib/pricing';
import { brand, fonts } from '@/lib/theme';

// Coach view of their team code: a batch discount for teams of 11 or more. Each family checks out with the code
// and the 20% comes off at checkout ($239 -> $191.20). No money goes to the team or coach.
export default function TeamCode() {
  const p = usePalette();
  const t = findCode('VSOC24')!;
  const [copied, setCopied] = useState(false);
  const joined = sampleSales.length;
  const saved = INDIVIDUAL_PRICE - priceWithCode(t);

  const copy = () => {
    const text = `Join RSF Athlete with our team code ${t.code}: ${t.discountPct}% off at checkout, ${money(priceWithCode(t))} instead of ${money(INDIVIDUAL_PRICE)} for the full program.`;
    (globalThis as { navigator?: { clipboard?: { writeText: (s: string) => Promise<void> } } }).navigator?.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Team code' }} />
      <MonoLabel>{`${t.coach} · ${t.team}`}</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 12 }}>Team discount</Text>

      <Panel tone="light">
        <MonoLabel color="#5E5E5B">Your team code</MonoLabel>
        <Text style={{ fontFamily: fonts.monoBold, fontSize: 40, color: brand.black, letterSpacing: 2, marginTop: 4 }}>{t.code}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 14, color: '#3d3d3a', marginTop: 4 }}>
          {`Each family enters the code at checkout and gets ${t.discountPct}% off: ${money(priceWithCode(t))} instead of ${money(INDIVIDUAL_PRICE)}.`}
        </Text>
        <Pressable onPress={copy} accessibilityRole="button" style={{ alignSelf: 'flex-start', marginTop: 12, backgroundColor: brand.black, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 }}>
          <Text style={{ fontFamily: fonts.bodyMedium, color: brand.offWhite }}>{copied ? 'Copied ✓' : 'Copy message for families'}</Text>
        </Pressable>
      </Panel>

      <Row style={{ gap: 8, marginBottom: 10 }}>
        <Stat label="Families joined" value={String(joined)} />
        <Stat label="Families saved" value={money(joined * saved)} />
      </Row>

      <Panel>
        <MonoLabel style={{ marginBottom: 6 }}>{`For teams of ${TEAM_MIN} or more`}</MonoLabel>
        <T kind="mute" style={{ fontSize: 13 }}>
          {`Team codes are for teams with ${TEAM_MIN} or more athletes. Every family on the team gets the discount from the first one. Smaller teams and individuals pay ${money(INDIVIDUAL_PRICE)}.`}
        </T>
      </Panel>

      <Panel>
        <MonoLabel style={{ marginBottom: 10 }}>Joined with your code</MonoLabel>
        {sampleSales.map((s, i) => (
          <Row key={s.family} style={{ marginBottom: 10 }}>
            <Avatar name={s.athlete} i={i} size={32} />
            <View style={{ flex: 1 }}>
              <T style={{ fontSize: 15 }}>{s.athlete}</T>
              <T kind="mute" style={{ fontSize: 12 }}>{new Date(`${s.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</T>
            </View>
            <Text style={{ fontFamily: fonts.monoBold, color: brand.volt }}>{money(priceWithCode(t))}</Text>
          </Row>
        ))}
      </Panel>
      <T kind="mute" style={{ fontSize: 12 }}>Sample data. No money moves in the demo.</T>
    </Screen>
  );
}
