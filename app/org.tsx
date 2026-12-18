import { Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { BigButton, MonoLabel, Panel } from '@/components/athletes';
import { Input, Row, Screen, T, usePalette } from '@/components/ui';
import { money, seatTiers, tierFor } from '@/lib/pricing';
import { brand, fonts } from '@/lib/theme';

// RSF for organizations: volume seat pricing for clubs, schools and leagues, a price estimate, and a quote request.
export default function Org() {
  const p = usePalette();
  const [seats, setSeats] = useState('60');
  const [org, setOrg] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [bought, setBought] = useState(false);
  const n = Math.max(0, parseInt(seats.replace(/\D/g, ''), 10) || 0);
  const tier = tierFor(n);
  const ready = org.trim() && contact.trim() && email.includes('@') && n >= 10;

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

      {seatTiers.map((t) => (
        <Panel key={t.label} tone={n >= t.min && n <= t.max ? 'alert' : 'dark'}>
          <Row>
            <View style={{ flex: 1 }}>
              <T kind="strong" style={{ fontSize: 18 }}>{t.label}</T>
              <T kind="mute" style={{ fontSize: 13 }}>{t.who}</T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 26, color: brand.orange }}>{`$${t.price}`}</Text>
              <T kind="mute" style={{ fontSize: 12 }}>per athlete / season</T>
            </View>
          </Row>
        </Panel>
      ))}

      <Panel>
        <MonoLabel style={{ marginBottom: 8 }}>Every organization gets</MonoLabel>
        {[
          'All 8 modules, worksheets, journal and Year in Review for each athlete',
          'Coaches Corner for every coach, with their own roster',
          'An admin view across all your teams',
          'Seats you can move between teams during the season',
          'Coaches Toolkit and onboarding call for your staff',
          'Invoice or card payment, with W-9 for schools',
        ].map((x) => (
          <T key={x} style={{ fontSize: 14, marginBottom: 4 }}>{`✓  ${x}`}</T>
        ))}
      </Panel>

      <Panel>
        <MonoLabel style={{ marginBottom: 8 }}>Buy now by card</MonoLabel>
        <T kind="mute" style={{ fontSize: 13, marginBottom: 8 }}>For teams and small clubs (10–99 seats). Seats show up in Team access right away.</T>
        <Input value={seats} onChangeText={setSeats} placeholder="Number of athletes" keyboardType="number-pad" accessibilityLabel="Seats to buy" style={{ borderRadius: 14 }} />
        <T style={{ fontSize: 14, marginTop: 8 }}>{n >= 10 ? `${n} seats × $${tier.price} = ${money(n * tier.price)}` : 'Seat blocks start at 10 athletes.'}</T>
        {bought ? (
          <T kind="strong" style={{ marginTop: 10, color: brand.volt }}>Checkout opens when RSF payments go live. Demo only: nothing was charged.</T>
        ) : (
          <BigButton title={n >= 100 ? 'Over 100 seats? Request a quote below' : `Buy ${n >= 10 ? n : ''} seats`.replace('  ', ' ')} onPress={() => (n >= 10 && n < 100 ? setBought(true) : null)} style={{ marginTop: 10, opacity: n >= 10 && n < 100 ? 1 : 0.5 }} />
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
            {n >= 10 ? (
              <T style={{ fontSize: 14 }}>{`Estimate: ${n} seats × $${tier.price} = ${money(n * tier.price)} per season`}</T>
            ) : (
              <T kind="mute" style={{ fontSize: 13 }}>Seat blocks start at 10 athletes.</T>
            )}
            <BigButton title="Request a quote" onPress={() => (ready ? setSent(true) : null)} style={{ marginTop: 4, opacity: ready ? 1 : 0.5 }} />
          </View>
        )}
      </Panel>
      <T kind="mute" style={{ fontSize: 12 }}>Sample prices for the demo.</T>
    </Screen>
  );
}
