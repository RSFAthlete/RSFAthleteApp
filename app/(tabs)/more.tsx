import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { MonoLabel, Panel } from '@/components/athletes';
import { Row, Screen, T, usePalette } from '@/components/ui';
import { Role, useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

type Item = { title: string; sub: string; href: string; icon: string };

const items: Record<Role, Item[]> = {
  athlete: [
    { title: 'Community', sub: 'RSF Athletes', href: '/portal', icon: '◎' },
    { title: 'Rewards', sub: 'Points, level and badges', href: '/rewards', icon: '✱' },
    { title: 'Year in Review', sub: 'Your year in RSF, by mental performance area', href: '/review', icon: '★' },
    { title: 'Training', sub: '10-minute workout and schedule', href: '/training', icon: '▲' },
    { title: 'RSF Store', sub: 'Merch and gear', href: '/store', icon: '◆' },
    { title: 'Plan', sub: 'How you joined RSF Athlete', href: '/plans', icon: '$' },
  ],
  coach: [
    { title: 'Team access', sub: 'Seats, team code and invites', href: '/seats', icon: '◉' },
    { title: 'Buy seats (wholesale)', sub: '$139 per athlete, or 50 seats for $2,500', href: '/org', icon: '▦' },
    { title: 'Partner program', sub: 'For independent mental performance coaches', href: '/partner', icon: '✱' },
    { title: 'Team fundraiser', sub: 'Your code: families save, your team earns', href: '/fundraiser', icon: '♥' },
    { title: 'Community', sub: 'RSF Coaches', href: '/portal', icon: '◎' },
    { title: 'Coaches toolkit', sub: 'Toolkit and worksheet PDFs', href: '/toolkit', icon: '▤' },
    { title: 'RSF Store', sub: 'Merch for your team', href: '/store', icon: '◆' },
    { title: 'Plans', sub: 'Team seats and pricing', href: '/plans', icon: '$' },
  ],
  parent: [
    { title: 'RSF Store', sub: 'Merch and gear', href: '/store', icon: '◆' },
    { title: 'RSF Bot', sub: 'How to support your athlete', href: '/bot', icon: '✦' },
    { title: 'Plans', sub: 'Buy the program for your athlete', href: '/plans', icon: '$' },
  ],
};

const partnerItems: Item[] = [
  { title: 'Partner account', sub: 'Seats, your price and margin', href: '/partner', icon: '✱' },
  { title: 'Client access', sub: 'Client code and invites', href: '/seats', icon: '◉' },
  { title: 'Community', sub: 'RSF Coaches', href: '/portal', icon: '◎' },
  { title: 'Coaches toolkit', sub: 'Toolkit and worksheet PDFs', href: '/toolkit', icon: '▤' },
  { title: 'RSF Store', sub: 'Merch and gear', href: '/store', icon: '◆' },
];

export default function More() {
  const p = usePalette();
  const { role, signOut, partner } = useStore();
  const list: Item[] = [...(role === 'coach' && partner ? partnerItems : items[role]), { title: 'Profile and settings', sub: 'Account, switch view (demo)', href: '/profile', icon: '○' }];

  return (
    <Screen>
      <MonoLabel>Menu</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 12 }}>More</Text>
      {list.map((x) => (
        <Panel key={x.title} onPress={() => router.push(x.href as never)}>
          <Row>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: p.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: brand.orange, fontSize: 16 }}>{x.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <T kind="strong">{x.title}</T>
              <T kind="mute" style={{ fontSize: 13 }}>{x.sub}</T>
            </View>
            <Text style={{ fontSize: 18, color: p.mute }}>›</Text>
          </Row>
        </Panel>
      ))}
      <Panel onPress={() => { signOut(); router.replace('/sign-in'); }}>
        <T style={{ color: brand.orange }}>Sign out</T>
      </Panel>
    </Screen>
  );
}
