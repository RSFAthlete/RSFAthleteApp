import { Text, View } from 'react-native';

import { MonoLabel, Panel, Ring } from '@/components/athletes';
import { Row, Screen, T, usePalette } from '@/components/ui';
import { badges, earn, levelFor } from '@/lib/rewards';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

export default function Rewards() {
  const p = usePalette();
  const { xp, progress, streak } = useStore();
  const lvl = levelFor(xp);
  const list = badges(progress, streak);

  return (
    <Screen>
      <MonoLabel>Effort, not talent</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 14 }}>Rewards</Text>

      <Panel>
        <Row>
          <View style={{ flex: 1 }}>
            <MonoLabel>Points</MonoLabel>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 44, color: p.ink }}>{xp.toLocaleString()}</Text>
            <T kind="mute" style={{ fontSize: 13 }}>{`${(lvl.next - xp).toLocaleString()} XP to Level ${lvl.level + 1}`}</T>
          </View>
          <Ring pct={lvl.pct} size={104} label={String(lvl.level).padStart(2, '0')} sub="Level" />
        </Row>
      </Panel>

      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 20, color: p.ink, marginTop: 12, marginBottom: 10 }}>Badges</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {list.map((b) => (
          <View key={b.id} style={{ width: '31%', flexGrow: 1, backgroundColor: p.card, borderRadius: 14, padding: 12, alignItems: 'center', opacity: b.earned ? 1 : 0.45, borderWidth: 1, borderColor: b.earned ? brand.volt : p.card }}>
            <Text style={{ fontSize: 26, color: b.earned ? brand.volt : p.mute, fontFamily: fonts.wordmark }}>{b.earned ? '✱' : '○'}</Text>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: p.ink, textAlign: 'center', marginTop: 4 }}>{b.title}</Text>
            <MonoLabel>{b.sub}</MonoLabel>
          </View>
        ))}
      </View>

      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 20, color: p.ink, marginTop: 18, marginBottom: 10 }}>Ways to earn</Text>
      <Panel>
        {earn.map((e, i) => (
          <Row key={e.what} style={{ paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderTopColor: p.line }}>
            <T style={{ flex: 1 }}>{e.what}</T>
            <MonoLabel color={brand.orange}>{`+${e.xp} XP`}</MonoLabel>
          </Row>
        ))}
      </Panel>
      <T kind="mute" style={{ fontSize: 12, marginTop: 6 }}>Team rewards are set by your coach. Anything with real value needs a parent to OK it.</T>
    </Screen>
  );
}
