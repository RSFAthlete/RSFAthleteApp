import { Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Avatar, BigButton, MonoLabel, Panel, Stat } from '@/components/athletes';
import { Input, Row, Screen, T, usePalette } from '@/components/ui';
import { BLOCK_PRICE, BLOCK_SEATS, money, partner } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { lastActiveLabel, Seat, seatTotal, seats as initial, team, teamCode } from '@/lib/team';
import { brand, fonts } from '@/lib/theme';

// Coach seat manager: how many seats, who has one, who hasn't joined, and invites.
export default function Seats() {
  const p = usePalette();
  const { partner: isPartner } = useStore();
  const [list, setList] = useState<Seat[]>(initial);
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const [total, setTotal] = useState(isPartner ? partner.seatsBought : seatTotal);
  const active = list.filter((s) => s.status === 'Active').length;
  const invited = list.filter((s) => s.status === 'Invited').length;
  const open = total - active - invited;

  const invite = () => {
    const e = email.trim();
    if (!e.includes('@') || open <= 0) return;
    setList([...list, { name: e.split('@')[0], email: e, status: 'Invited' }]);
    setEmail('');
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: isPartner ? 'Client access' : 'Team access' }} />
      <MonoLabel>{isPartner ? `Partner coach · ${partner.business}` : `Coach · ${team.name}`}</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 12 }}>{isPartner ? 'Client access' : 'Team access'}</Text>

      <Row style={{ gap: 8, marginBottom: 10 }}>
        <Stat label="Active" value={String(active)} of={String(total)} />
        <Stat label="Invited" value={String(invited)} />
        <Stat label="Open seats" value={String(open)} />
      </Row>

      <Panel tone="light">
        <MonoLabel color="#5E5E5B">{isPartner ? 'Client code' : 'Team code'}</MonoLabel>
        <Row style={{ marginTop: 6 }}>
          <Text style={{ flex: 1, fontFamily: fonts.monoBold, fontSize: 26, color: brand.black }}>{isPartner ? 'RIVERA50' : teamCode}</Text>
          <Pressable onPress={() => setCopied(true)} accessibilityRole="button" style={{ backgroundColor: brand.orange, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 }}>
            <Text style={{ fontFamily: fonts.bodyMedium, color: brand.black }}>{copied ? 'Copied' : 'Copy'}</Text>
          </Pressable>
        </Row>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#5E5E5B', marginTop: 6 }}>{isPartner ? 'Clients enter this code when they sign up. Each one uses a seat.' : 'Athletes enter this code when they sign up. Each one uses a seat.'}</Text>
      </Panel>

      <Panel>
        <T kind="strong" style={{ marginBottom: 8 }}>Invite by email</T>
        <Row>
          <Input value={email} onChangeText={setEmail} placeholder="athlete@email.com" autoCapitalize="none" keyboardType="email-address" accessibilityLabel="Invite email" onSubmitEditing={invite} />
          <Pressable onPress={invite} accessibilityRole="button" style={{ backgroundColor: brand.orange, borderRadius: 10, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ fontFamily: fonts.bodyMedium, color: brand.black }}>Invite</Text>
          </Pressable>
        </Row>
      </Panel>

      <T kind="strong" style={{ fontSize: 18, marginTop: 8, marginBottom: 8 }}>Seats</T>
      {list.map((s, i) => (
        <Panel key={s.email} style={{ paddingVertical: 10 }}>
          <Row>
            <Avatar name={s.name} i={i} size={32} />
            <View style={{ flex: 1 }}>
              <T kind="strong" style={{ fontSize: 15, textTransform: 'capitalize' }}>{s.name}</T>
              <T kind="mute" style={{ fontSize: 12 }}>{s.status === 'Active' ? lastActiveLabel(s.lastActive ?? 0) : s.email}</T>
            </View>
            <MonoLabel color={s.status === 'Active' ? brand.volt : brand.orange}>{s.status}</MonoLabel>
            <Pressable onPress={() => setList(list.filter((x) => x.email !== s.email))} accessibilityRole="button" accessibilityLabel={`Free ${s.name}'s seat`} hitSlop={8}>
              <Text style={{ color: p.mute, fontSize: 18, marginLeft: 6 }}>×</Text>
            </Pressable>
          </Row>
        </Panel>
      ))}
      <BigButton title={isPartner ? `Add ${BLOCK_SEATS} more seats · ${money(BLOCK_PRICE)}` : 'Add 5 more seats'} tone="plain" onPress={() => setTotal(total + (isPartner ? BLOCK_SEATS : 5))} style={{ borderWidth: 1, borderColor: p.line, marginTop: 4 }} />
      <T kind="mute" style={{ fontSize: 12, marginTop: 8 }}>Removing someone frees their seat for another athlete. Sample data.</T>
    </Screen>
  );
}
