import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { BigButton, MonoLabel, Panel } from '@/components/athletes';
import { Input, Row, Screen, T, usePalette } from '@/components/ui';
import { BLOCK_PRICE, BLOCK_SEATS, INDIVIDUAL_PRICE, money, quote, SEAT_PRICE } from '@/lib/pricing';
import { brand, fonts } from '@/lib/theme';

// Wholesale for facilities, clubs, schools and independent coaches: 50-seat blocks at $3,000 ($60 a seat).
// Athletes join with the buyer's code and never see this price; the buyer charges what they want.
export default function Org() {
  const p = usePalette();
  const [seats, setSeats] = useState('60');
  const [org, setOrg] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [bought, setBought] = useState(false);
  const n = Math.max(0, parseInt(seats.replace(/\D/g, ''), 10) || 0);
  const q = quote(n);
  const ready = org.trim() && contact.trim() && email.includes('@') && n >= 1;
  const estimate = n >= 1 ? `${q.blocks} × ${BLOCK_SEATS} seats × ${money(BLOCK_PRICE)} = ${money(q.total)} (${q.seats} seats)` : 'Enter how many athletes.';

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Organizations' }} />
      <MonoLabel color={brand.orange}>RSF for clubs, schools and leagues</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, lineHeight: 34, color: p.ink, marginTop: 4, marginBottom: 6 }}>Mental performance for every team you run</Text>
      <T kind="mute" style={{ marginBottom: 14 }}>Buy a block of seats, hand them out to your coaches and teams, and see progress across your whole program.</T>

      <Panel tone="light">
        <MonoLabel color={brand.orange}>Free pilot</MonoLabel>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 18, color: brand.black, marginTop: 4 }}>Try RSF free with one team for 2 weeks</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#3d3d3a', marginTop: 2 }}>Modules 1 and 2 for up to 25 athletes, plus Coaches Corner. Ask in the quote form below.</Text>
      </Panel>

      <Panel tone="alert">
        <Row>
          <View style={{ flex: 1 }}>
            <T kind="strong" style={{ fontSize: 18 }}>{`Wholesale · ${BLOCK_SEATS} seats`}</T>
            <T kind="mute" style={{ fontSize: 13 }}>Facilities, clubs, schools and independent coaches</T>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 26, color: brand.orange }}>{money(BLOCK_PRICE)}</Text>
            <T kind="mute" style={{ fontSize: 12 }}>{`${money(SEAT_PRICE)} a seat`}</T>
          </View>
        </Row>
        <T style={{ fontSize: 13, marginTop: 10 }}>{`Charge your athletes whatever you want, or include RSF in your own coaching. Your athletes join with your code, and the only price they ever see is ${money(INDIVIDUAL_PRICE)}. At ${money(INDIVIDUAL_PRICE)} a seat you keep ${money(INDIVIDUAL_PRICE - SEAT_PRICE)} each, ${money((INDIVIDUAL_PRICE - SEAT_PRICE) * BLOCK_SEATS)} on a full block.`}</T>
      </Panel>

      <Panel onPress={() => router.push('/partner')} tone="light">
        <MonoLabel color={brand.orange}>Mental performance coach?</MonoLabel>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 18, color: brand.black, marginTop: 4 }}>{'Become an RSF partner coach  ›'}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#3d3d3a', marginTop: 2 }}>{`Buy ${BLOCK_SEATS} seats for ${money(BLOCK_PRICE)}, include RSF in your own program and set your own price.`}</Text>
      </Panel>

      <Panel>
        <MonoLabel style={{ marginBottom: 8 }}>Every organization gets</MonoLabel>
        {[
          'All 8 modules, worksheets, journal and Year in Review for each athlete',
          'Coaches Corner for every coach, with their own roster',
          'An admin view across all your teams',
          'One seat pool shared across all your teams, moved as you need',
          'Each team gets its own join code, roster and coach',
          'Coaches Toolkit and onboarding call for your staff',
          'Invoice or card payment, with W-9 for schools',
        ].map((x) => (
          <T key={x} style={{ fontSize: 14, marginBottom: 4 }}>{`✓  ${x}`}</T>
        ))}
      </Panel>

      <Panel>
        <MonoLabel style={{ marginBottom: 8 }}>Buy now by card</MonoLabel>
        <T kind="mute" style={{ fontSize: 13, marginBottom: 8 }}>{`Seats come in blocks of ${BLOCK_SEATS}. They show up in Team access right away.`}</T>
        <Input value={seats} onChangeText={setSeats} placeholder="Number of athletes" keyboardType="number-pad" accessibilityLabel="Seats to buy" style={{ borderRadius: 14 }} />
        <T style={{ fontSize: 14, marginTop: 8 }}>{estimate}</T>
        {bought ? (
          <T kind="strong" style={{ marginTop: 10, color: brand.volt }}>Checkout opens when RSF payments go live. Demo only: nothing was charged.</T>
        ) : (
          <BigButton title={n >= 1 ? `Buy for ${money(q.total)}` : 'Buy seats'} onPress={() => (n >= 1 ? setBought(true) : null)} style={{ marginTop: 10, opacity: n >= 1 ? 1 : 0.5 }} />
        )}
      </Panel>

      <Panel>
        <MonoLabel style={{ marginBottom: 8 }}>Get a quote or invoice</MonoLabel>
        <T kind="mute" style={{ fontSize: 13, marginBottom: 8 }}>For schools, districts and leagues: pay by invoice or purchase order.</T>
        {sent ? (
          <View style={{ borderRadius: 12, padding: 12, backgroundColor: 'rgba(202,214,50,0.16)' }}>
            <T kind="strong">Thanks. We will be in touch within 2 business days.</T>
            <T kind="mute" style={{ fontSize: 13 }}>Demo only: nothing was sent.</T>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            <Input value={org} onChangeText={setOrg} placeholder="Organization (club, school, league)" accessibilityLabel="Organization" style={{ borderRadius: 14 }} />
            <Input value={contact} onChangeText={setContact} placeholder="Your name and role" accessibilityLabel="Your name and role" style={{ borderRadius: 14 }} />
            <Input value={email} onChangeText={setEmail} placeholder="Work email" autoCapitalize="none" keyboardType="email-address" accessibilityLabel="Work email" style={{ borderRadius: 14 }} />
            <Input value={seats} onChangeText={setSeats} placeholder="Number of athletes" keyboardType="number-pad" accessibilityLabel="Number of athletes" style={{ borderRadius: 14 }} />
            <T style={{ fontSize: 14 }}>{n >= 1 ? `Estimate: ${estimate}` : 'Enter how many athletes.'}</T>
            <BigButton title="Request a quote" onPress={() => (ready ? setSent(true) : null)} style={{ marginTop: 4, opacity: ready ? 1 : 0.5 }} />
          </View>
        )}
      </Panel>
      <T kind="mute" style={{ fontSize: 12 }}>Demo only: no payment is taken.</T>
    </Screen>
  );
}
