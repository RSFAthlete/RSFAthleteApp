import { router, Stack } from 'expo-router';
import { Text, View } from 'react-native';

import { BigButton, MonoLabel, Panel } from '@/components/athletes';
import { Row, Screen, T, usePalette } from '@/components/ui';
import { plans } from '@/lib/plans';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

export default function Plans() {
  const p = usePalette();
  const { plan, setPlan, role } = useStore();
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
        return (
          <Panel key={x.id} tone={current ? 'alert' : 'dark'}>
            <Row style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <T kind="strong" style={{ fontSize: 20 }}>{x.name}</T>
                <T kind="mute" style={{ fontSize: 13 }}>{x.per}</T>
              </View>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 28, color: brand.orange }}>{x.price}</Text>
            </Row>
            <View style={{ marginVertical: 10, gap: 4 }}>
              {x.points.map((pt) => (
                <T key={pt} style={{ fontSize: 14 }}>{`✓  ${pt}`}</T>
              ))}
            </View>
            {current ? (
              <MonoLabel color={brand.volt}>Your current plan</MonoLabel>
            ) : x.id === 'team' ? (
              <BigButton title={role === 'coach' ? 'Buy seats for my team' : 'Ask my coach for a team code'} onPress={() => (role === 'coach' ? router.push('/seats') : done('team'))} />
            ) : (
              <BigButton title={`Buy for ${x.price}`} onPress={() => done('individual')} />
            )}
          </Panel>
        );
      })}
      <T kind="mute" style={{ fontSize: 12 }}>Sample prices. In the live app, individual purchases go through the App Store or Google Play, and team seats are bought on the web.</T>
    </Screen>
  );
}
