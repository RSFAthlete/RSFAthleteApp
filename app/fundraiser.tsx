import { Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Avatar, MonoLabel, Panel, Stat } from '@/components/athletes';
import { Row, Screen, T, usePalette } from '@/components/ui';
import { findCode, money, TEAM_MIN, priceWithCode, sampleSales, shareOf } from '@/lib/pricing';
import { brand, fonts } from '@/lib/theme';

// Coach view of their team code: families who joined with it and what the team has earned.
// The share is paid to the team or booster club (Stripe Connect in the live app), never to the coach personally.
export default function Fundraiser() {
  const p = usePalette();
  const t = findCode('VSOC24')!;
  const [copied, setCopied] = useState(false);
  const [asked, setAsked] = useState(false);
  const sales = sampleSales.length;
  const unlocked = sales >= TEAM_MIN;
  const raised = unlocked ? sales * shareOf(t) : 0;
  const pending = unlocked ? sampleSales.filter((s) => s.date >= '2026-12-01').length * shareOf(t) : 0;

  const copy = () => {
    const text = `Join RSF Athlete with our team code ${t.code}. It's ${money(priceWithCode(t))} for the full program, and ${t.sharePct}% (${money(shareOf(t))}) goes to ${t.payee} once ${TEAM_MIN} of us join.`;
    (globalThis as { navigator?: { clipboard?: { writeText: (s: string) => Promise<void> } } }).navigator?.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Team fundraiser' }} />
      <MonoLabel>{`${t.coach} · ${t.team}`}</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 12 }}>Team fundraiser</Text>

      <Panel tone="light">
        <MonoLabel color="#5E5E5B">Your team code</MonoLabel>
        <Text style={{ fontFamily: fonts.monoBold, fontSize: 40, color: brand.black, letterSpacing: 2, marginTop: 4 }}>{t.code}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 14, color: '#3d3d3a', marginTop: 4 }}>
          {`Families pay ${money(priceWithCode(t))} with your code. Once ${TEAM_MIN} athletes join, ${t.sharePct}% (${money(shareOf(t))}) of every sale goes to ${t.payee}, counting the first ${TEAM_MIN} too.`}
        </Text>
        <Pressable onPress={copy} accessibilityRole="button" style={{ alignSelf: 'flex-start', marginTop: 12, backgroundColor: brand.black, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 }}>
          <Text style={{ fontFamily: fonts.bodyMedium, color: brand.offWhite }}>{copied ? 'Copied ✓' : 'Copy message for families'}</Text>
        </Pressable>
      </Panel>

      <Row style={{ gap: 8, marginBottom: 10 }}>
        <Stat label="Families joined" value={String(sales)} of={unlocked ? undefined : String(TEAM_MIN)} />
        <Stat label="Raised for team" value={money(raised)} />
      </Row>

      <Panel>
        <MonoLabel style={{ marginBottom: 6 }}>Payouts</MonoLabel>
        <Row>
          <View style={{ flex: 1 }}>
            <T kind="strong">{t.payee}</T>
            <T kind="mute" style={{ fontSize: 13 }}>{`Next payout ${money(pending)} on Jan 1 · paid monthly`}</T>
          </View>
        </Row>
        <T kind="mute" style={{ fontSize: 13, marginTop: 10 }}>
          The team share goes to your team or booster club account, not to you personally. Many schools do not allow coaches to earn from their own athletes, so this keeps it clean.
        </T>
        <Pressable
          onPress={() => setAsked(true)}
          accessibilityRole="button"
          style={{ marginTop: 12, borderRadius: 14, borderWidth: 1, borderColor: p.line, padding: 12, alignItems: 'center' }}>
          <Text style={{ fontFamily: fonts.bodyMedium, color: p.ink }}>{asked ? 'Payout setup opens when RSF payments go live' : 'Set up booster club payouts'}</Text>
        </Pressable>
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
            <Text style={{ fontFamily: fonts.monoBold, color: brand.volt }}>{`+${money(shareOf(t))}`}</Text>
          </Row>
        ))}
      </Panel>
      <T kind="mute" style={{ fontSize: 12 }}>Sample data. No money moves in the demo.</T>
    </Screen>
  );
}
