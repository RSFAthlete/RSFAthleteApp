import { Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BigButton, MonoLabel, Panel } from '@/components/athletes';
import { Row, Screen, T, usePalette } from '@/components/ui';
import { products, sections } from '@/lib/shop';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

export default function Store() {
  const p = usePalette();
  const { cart, addToCart } = useStore();
  const [checkout, setCheckout] = useState(false);
  const items = Object.entries(cart);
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
                <View style={{ height: 150, borderRadius: 14, backgroundColor: p.card, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  <View style={{ width: 84, height: 84, borderRadius: 12, backgroundColor: x.color, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: p.line }}>
                    <Text style={{ fontSize: 40, color: x.color === '#212120' ? brand.orange : brand.black, fontFamily: fonts.wordmark }}>✱</Text>
                  </View>
                  {x.tag ? <View style={{ position: 'absolute', top: 8, left: 8, backgroundColor: brand.orange, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}><MonoLabel color={brand.black}>{x.tag}</MonoLabel></View> : null}
                </View>
                <T style={{ fontSize: 14, marginTop: 6 }}>{x.name}</T>
                <Row style={{ marginTop: 2 }}>
                  <T kind="strong" style={{ flex: 1 }}>{`$${x.price}`}</T>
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
          <T kind="strong">{`$${total}`}</T>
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
        {count ? <BigButton title={checkout ? 'Checkout opens in the live app' : 'Checkout'} onPress={() => setCheckout(true)} style={{ marginTop: 12 }} /> : null}
      </Panel>
      <T kind="mute" style={{ fontSize: 12 }}>Sample products and prices. Orders will run through a Shopify store with shipping to your door.</T>
    </Screen>
  );
}
