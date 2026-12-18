import { useState } from 'react';
import { Text, View } from 'react-native';

import { Avatar, BigButton, MonoLabel, Panel } from '@/components/athletes';
import { Input, Row, Screen, T, usePalette } from '@/components/ui';
import { Role, useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

// Athletes and coaches each join their community at sign-up (supabase/migrations/0002_communities.sql).
const spaces: Record<Exclude<Role, 'parent'>, { name: string; blurb: string; prompt: string }> = {
  coach: { name: 'RSF Coaches', blurb: 'Every coach using RSF Athlete.', prompt: 'Share an idea or ask other coaches' },
  athlete: { name: 'RSF Athletes', blurb: 'Athletes across every RSF team. Posts are checked before they show.', prompt: 'Share a win from this week' },
};

export default function Community() {
  const p = usePalette();
  const { role, community, addPost } = useStore();
  const [text, setText] = useState('');
  const key = role === 'coach' ? 'coach' : 'athlete';
  const space = spaces[key];
  const posts = community[key];

  const post = () => {
    const t = text.trim();
    if (!t) return;
    addPost(t);
    setText('');
  };

  return (
    <Screen>
      <MonoLabel>Community</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4 }}>{space.name}</Text>
      <T kind="mute" style={{ marginBottom: 12 }}>{space.blurb}</T>

      <Panel style={{ borderColor: brand.volt }}>
        <MonoLabel color={brand.volt}>{"✱ You're in"}</MonoLabel>
        <T style={{ marginTop: 4, fontSize: 14 }}>You joined automatically when you signed up.</T>
      </Panel>

      <Panel>
        <Row>
          <Input value={text} onChangeText={setText} placeholder={space.prompt} multiline accessibilityLabel="New post" />
        </Row>
        <BigButton title="Post" onPress={post} style={{ marginTop: 10, minHeight: 44 }} />
      </Panel>

      {posts.map((x, i) => (
        <Panel key={i}>
          <Row style={{ marginBottom: 8 }}>
            <Avatar name={x.author.replace('You · ', '')} i={i} size={32} />
            <T kind="strong" style={{ flex: 1, fontSize: 14 }}>{x.author}</T>
            {x.pending ? <MonoLabel color={brand.orange}>Waiting for review</MonoLabel> : null}
          </Row>
          <T>{x.text}</T>
          <View style={{ marginTop: 8 }}>
            <T kind="mute" style={{ fontSize: 13 }}>{`${x.replies} replies`}</T>
          </View>
        </Panel>
      ))}
    </Screen>
  );
}
