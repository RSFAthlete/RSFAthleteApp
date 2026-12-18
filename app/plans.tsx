import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { BigButton, MonoLabel, Panel } from '@/components/athletes';
import { Input, Row, Screen, T, usePalette } from '@/components/ui';
import { plans } from '@/lib/plans';
import { findCode, INDIVIDUAL_PRICE, money, PROGRAM_ONLY_PRICE, priceWithCode, shareOf } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

export default function Plans() {
  const p = usePalette();
  const { plan, setPlan, role } = useStore();
  const [code, setCode] = useState('');
  const team = code.trim() ? findCode(code) : undefined;
  const done = (id: 'individual' | 'team') => {
    setPlan(id);
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Plans' }} />
      <MonoLabel>Get the full program</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 12 }}>Choose how to join</Text>

      {plans.map((x) => {
        const current = plan === x.id;
        const individual = x.id === 'individual';
        return (
          <Panel key={x.id} tone={current ? 'alert' : 'dark'}>
            <Row style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <T kind="strong" style={{ fontSize: 20 }}>{x.name}</T>
                <T kind="mute" style={{ fontSize: 13 }}>{x.per}</T>
              </View>
              {individual && team ? (
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontFamily: fonts.body, fontSize: 15, color: p.mute, textDecorationLine: 'line-through' }}>{money(INDIVIDUAL_PRICE)}</Text>
                  <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 28, color: brand.orange }}>{money(priceWithCode(team))}</Text>
                </View>
              ) : (
                <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 28, color: brand.orange }}>{x.price}</Text>
              )}
            </Row>
            <View style={{ marginVertical: 10, gap: 4 }}>
              {x.points.map((pt) => (
                <T key={pt} style={{ fontSize: 14 }}>{`✓  ${pt}`}</T>
              ))}
            </View>

            {individual && role !== 'coach' && !current ? (
              <View style={{ marginBottom: 10 }}>
                <T kind="label" style={{ marginBottom: 6 }}>Team code (optional)</T>
                <Input value={code} onChangeText={setCode} placeholder="e.g. VSOC24" autoCapitalize="characters" accessibilityLabel="Team code" style={{ borderRadius: 14 }} />
                {team ? (
                  <View style={{ borderRadius: 12, padding: 10, marginTop: 8, backgroundColor: 'rgba(202,214,50,0.16)' }}>
                    <T kind="strong" style={{ fontSize: 14 }}>{`${team.team} · ${team.coach}`}</T>
                    <T style={{ fontSize: 13 }}>{`You save ${team.discountPct}%, and ${money(shareOf(team))} goes to ${team.payee}.`}</T>
                  </View>
                ) : code.trim().length >= 4 ? (
                  <T kind="mute" style={{ fontSize: 13, marginTop: 6 }}>We do not know that code. Check with your coach. Try VSOC24 in the demo.</T>
                ) : null}
              </View>
            ) : null}

            {current ? (
              <MonoLabel color={brand.volt}>Your current plan</MonoLabel>
            ) : !individual ? (
              role === 'coach' ? (
                <View style={{ gap: 8 }}>
                  <BigButton title="Buy seats for my team" onPress={() => router.push('/seats')} />
                  <BigButton title="50 seats for $2,500 (clubs and schools)" tone="plain" onPress={() => router.push('/org')} style={{ borderWidth: 1, borderColor: p.line }} />
                  <BigButton title="Independent coach? Become a partner" tone="plain" onPress={() => router.push('/partner')} style={{ borderWidth: 1, borderColor: p.line }} />
                </View>
              ) : (
                <View style={{ gap: 8 }}>
                  {role === 'parent' ? <BigButton title={`Buy for my athlete · ${money(PROGRAM_ONLY_PRICE)}`} onPress={() => done('team')} /> : null}
                  <BigButton title="My team has seats: ask my coach" tone={role === 'parent' ? 'plain' : undefined} onPress={() => done('team')} style={role === 'parent' ? { borderWidth: 1, borderColor: p.line } : undefined} />
                </View>
              )
            ) : (
              <BigButton title={`Buy for ${money(team ? priceWithCode(team) : INDIVIDUAL_PRICE)}`} onPress={() => done('individual')} />
            )}
          </Panel>
        );
      })}
      {role === 'coach' ? (
        <Panel onPress={() => router.push('/fundraiser')} tone="light">
          <MonoLabel color={brand.orange}>Team fundraiser</MonoLabel>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 18, color: brand.black, marginTop: 4 }}>{'Families buy with your code, your team earns 20%  ›'}</Text>
        </Panel>
      ) : null}
      <T kind="mute" style={{ fontSize: 12 }}>Demo only: no payment is taken.</T>
    </Screen>
  );
}
