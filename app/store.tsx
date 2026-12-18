import { Stack } from 'expo-router';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';

import { MonoLabel, Panel } from '@/components/athletes';
import { ExtLink } from '@/components/ExtLink';
import { Row, Screen, T, usePalette } from '@/components/ui';
import { money, productUrl, products, sections, shopUrl } from '@/lib/shop';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

export default function Store() {
  const p = usePalette();
  const { cart, addToCart } = useStore();
  const items = Object.entries(cart).filter(([id]) => products.some((x) => x.id === id));
  const count = items.reduce((a, [, n]) => a + n, 0);
  const total = items.reduce((a, [id, n]) => a + (products.find((x) => x.id === id)?.price ?? 0) * n, 0);

  return (
    <Screen>
      <Stack.Screen options={{ title: 'RSF Store' }} />
      <MonoLabel>Wear the work</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, color: p.ink, marginTop: 4, marginBottom: 12 }}>RSF Store</Text>

      {sections.map((sec) => (
        <View key={sec} style={{ marginBottom: 14 }}>
          <T kind="strong" style={{ fontSize: 18, marginBottom: 8 }}>{sec}</T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {products.filter((x) => x.section === sec).map((x) => (
              <View key={x.id} style={{ width: 150 }}>
                <ExtLink url={productUrl(x.id)} label={`See ${x.name} in the RSF shop`}>
                  <View style={{ height: 150, borderRadius: 14, backgroundColor: '#F0F1ED', overflow: 'hidden' }}>
                    <Image source={x.image} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel={x.name} />
                    {x.tag ? <View style={{ position: 'absolute', top: 8, left: 8, backgroundColor: brand.orange, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}><MonoLabel color={brand.black}>{x.tag}</MonoLabel></View> : null}
                  </View>
                </ExtLink>
                <T style={{ fontSize: 14, marginTop: 6, minHeight: 44 }}>{x.name}</T>
                <Row style={{ marginTop: 2 }}>
                  <T kind="strong" style={{ flex: 1 }}>{money(x.price)}</T>
                  <Pressable onPress={() => addToCart(x.id)} accessibilityRole="button" accessibilityLabel={`Add ${x.name} to cart`}
                    style={{ backgroundColor: cart[x.id] ? brand.volt : brand.orange, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Text style={{ fontFamily: fonts.bodyMedium, color: brand.black }}>{cart[x.id] ? `${cart[x.id]} in cart` : 'Add'}</Text>
                  </Pressable>
                </Row>
              </View>
            ))}
          </ScrollView>
        </View>
      ))}

      <Panel>
        <Row>
          <T kind="strong" style={{ flex: 1 }}>{count ? `Cart · ${count} ${count === 1 ? 'item' : 'items'}` : 'Your cart is empty'}</T>
          <T kind="strong">{money(total)}</T>
        </Row>
        {items.map(([id, n]) => {
          const x = products.find((q) => q.id === id);
          return x ? (
            <Row key={id} style={{ marginTop: 8 }}>
              <T style={{ flex: 1, fontSize: 14 }}>{`${n} × ${x.name}`}</T>
              <Pressable onPress={() => addToCart(id, -1)} accessibilityRole="button" accessibilityLabel={`Remove one ${x.name}`}><T kind="mute">Remove</T></Pressable>
            </Row>
          ) : null;
        })}
        {count ? (
          <ExtLink url={shopUrl} label="Check out in the RSF shop" style={{ marginTop: 12 }}>
            <View style={{ backgroundColor: brand.orange, borderRadius: 14, minHeight: 52, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 17, color: brand.black }}>Check out in the RSF shop ↗</Text>
            </View>
          </ExtLink>
        ) : null}
      </Panel>
      <T kind="mute" style={{ fontSize: 12 }}>Items and prices from the RSF Athlete shop. Tap a photo to see sizes and colors. Checkout runs through the RSF shop for now.</T>
    </Screen>
  );
}
