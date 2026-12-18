import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { BigButton, MonoLabel, Panel } from '@/components/athletes';
import { Input, Row, Screen, T, usePalette } from '@/components/ui';
import { plans } from '@/lib/plans';
import { findCode, INDIVIDUAL_PRICE, money, priceWithCode, shareOf, TEAM_MIN } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

export default function Plans() {
  const p = usePalette();
  const { plan, setPlan, role } = useStore();
  const params = useLocalSearchParams<{ code?: string }>();
  const [code, setCode] = useState(typeof params.code === 'string' ? params.code : '');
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

      {plans.filter((x) => x.id === 'individual' || role === 'coach').map((x) => {
        const current = plan === x.id;
        const individual = x.id === 'individual';
        return (
          <Panel key={x.id} tone={current ? 'alert' : 'dark'}>
            <Row style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <T kind="strong" style={{ fontSize: 20 }}>{x.name}</T>
                <T kind="mute" style={{ fontSize: 13 }}>{x.per}</T>
              </View>
              {individual && team && team.discountPct > 0 ? (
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
                    <T style={{ fontSize: 13 }}>{`${money(shareOf(team))} of your ${money(priceWithCode(team))} goes to ${team.payee} as a team fundraiser once ${TEAM_MIN} athletes from the team join.`}</T>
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
                  <BigButton title="Buy wholesale seats" onPress={() => router.push('/org')} />
                  <BigButton title="Independent coach? Become a partner" tone="plain" onPress={() => router.push('/partner')} style={{ borderWidth: 1, borderColor: p.line }} />
                </View>
              ) : (
                <BigButton title="My team has seats: ask my coach" onPress={() => done('team')} />
              )
            ) : (
              <BigButton title={`Buy for ${money(team ? priceWithCode(team) : INDIVIDUAL_PRICE)}`} onPress={() => done('individual')} />
            )}
          </Panel>
        );
      })}
      {role !== 'coach' && plan !== 'team' ? (
        <Panel>
          <T kind="strong">Got a seat from your club or coach?</T>
          <T kind="mute" style={{ fontSize: 13, marginBottom: 8 }}>If your club, facility or coach gave you a code, you are already covered.</T>
          <BigButton title="I have a seat" tone="plain" onPress={() => done('team')} style={{ borderWidth: 1, borderColor: p.line }} />
        </Panel>
      ) : null}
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
