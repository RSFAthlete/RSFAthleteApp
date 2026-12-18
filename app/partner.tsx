import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { BigButton, MonoLabel, Panel, Stat } from '@/components/athletes';
import { Bar, Input, Row, Screen, T, usePalette } from '@/components/ui';
import { BLOCK_PRICE, BLOCK_SEATS, INDIVIDUAL_PRICE, LOW_SEATS, money, partner as sample, SEAT_PRICE, seatForecast } from '@/lib/pricing';
import { useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

// RSF partner program: independent mental performance coaches buy 50-seat blocks wholesale ($3,000)
// and include RSF in their own paid coaching at a price they set. They see client progress, never journals.
export default function Partner() {
  const p = usePalette();
  const { role, partner } = useStore();
  const isPartner = role === 'coach' && partner;
  const [price, setPrice] = useState(String(sample.clientPrice));
  const [business, setBusiness] = useState('');
  const [background, setBackground] = useState('');
  const [applied, setApplied] = useState(false);
  const [bought, setBought] = useState(false);
  const [teams, setTeams] = useState(sample.teams);
  const [newTeam, setNewTeam] = useState('');
  const charge = Math.max(0, parseInt(price.replace(/\D/g, ''), 10) || 0);
  const margin = charge - SEAT_PRICE;
  const total = sample.blocks.reduce((n, b) => n + b.seats, 0) + (bought ? BLOCK_SEATS : 0);
  const used = teams.reduce((n, t) => n + t.athletes, 0);
  const open = total - used;
  const low = open <= LOW_SEATS;
  const forecast = seatForecast(used, total, sample.blocks[0].bought);
  const active = teams.reduce((n, t) => n + t.active, 0);
  const avgDone = used ? Math.round(teams.reduce((n, t) => n + t.done * t.athletes, 0) / used) : 0;

  const steps = [
    ['Apply', 'Tell us about your coaching and who you work with.', isPartner || applied],
    ['RSF Certified Coach training', 'A short online course on the RSF method from Dr. Jason Selk.', isPartner],
    ['Partner agreement', 'How you present RSF, protect athletes and use the brand.', isPartner],
    [`Buy your first ${BLOCK_SEATS} seats`, `${money(BLOCK_PRICE)}, which is ${money(SEAT_PRICE)} a client.`, isPartner],
  ] as const;

  return (
    <Screen>
      <Stack.Screen options={{ title: isPartner ? 'Partner portal' : 'Partner program' }} />
      <MonoLabel color={brand.orange}>{isPartner ? `Partner coach · ${sample.business}` : 'For mental performance coaches'}</MonoLabel>
      <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 30, lineHeight: 34, color: p.ink, marginTop: 4, marginBottom: 6 }}>{isPartner ? 'Partner portal' : 'Bring RSF into your own coaching'}</Text>
      <T kind="mute" style={{ marginBottom: 14 }}>
        {`Buy seats wholesale, ${BLOCK_SEATS} for ${money(BLOCK_PRICE)}, and include the RSF program in your own coaching packages. You set your price and keep the difference.`}
      </T>

      {isPartner ? (
        <>
          <Panel tone={low ? 'alert' : 'dark'}>
            <Row style={{ marginBottom: 8 }}>
              <MonoLabel style={{ flex: 1 }} color={low ? brand.orange : undefined}>Seats</MonoLabel>
              <MonoLabel color={brand.volt}>RSF Certified Coach ✓</MonoLabel>
            </Row>
            <Row style={{ alignItems: 'flex-end', marginBottom: 8 }}>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 40, color: p.ink }}>{String(open)}</Text>
              <T kind="mute" style={{ flex: 1, marginBottom: 8 }}>{`seats left of ${total}`}</T>
            </Row>
            <Bar pct={(used / total) * 100} />
            <T style={{ fontSize: 13, marginTop: 8 }}>
              {low
                ? `Running low: ${open} seats left. Buy your next ${BLOCK_SEATS} before new athletes get stuck at sign-up.`
                : forecast.outBy
                  ? `${used} used. At about ${Math.round(forecast.perMonth)} new athletes a month, you will run out around ${forecast.outBy.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}.`
                  : `${used} used.`}
            </T>
            <T kind="mute" style={{ fontSize: 12, marginTop: 4 }}>
              {`Each seat is locked to one athlete account once claimed. Seats expire ${new Date(`${sample.blocks[0].expires}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}. We email you at ${LOW_SEATS} seats left.`}
            </T>
          </Panel>

          <Row style={{ gap: 8, marginBottom: 10 }}>
            <Stat label="Athletes" value={String(used)} />
            <Stat label="Avg. modules" value={`${avgDone}%`} />
            <Stat label="Active, 7 days" value={String(active)} of={String(used)} />
          </Row>

          <Panel>
            <MonoLabel style={{ marginBottom: 10 }}>Progress by team</MonoLabel>
            {teams.map((t) => (
              <View key={t.name} style={{ marginBottom: 12 }}>
                <Row>
                  <T kind="strong" style={{ flex: 1, fontSize: 15 }}>{t.name}</T>
                  <T kind="mute" style={{ fontSize: 13 }}>{t.athletes ? `${t.athletes} athletes · ${t.active} active` : 'Waiting for athletes'}</T>
                </Row>
                <T kind="mute" style={{ fontSize: 12, marginBottom: 4 }}>{`${t.sport} · join code ${t.code}`}</T>
                <Bar pct={t.done} />
              </View>
            ))}
            <Row style={{ marginTop: 2 }}>
              <Input value={newTeam} onChangeText={setNewTeam} placeholder="Team name, e.g. Eastside 15U" accessibilityLabel="New team name" style={{ borderRadius: 14 }} />
              <BigButton
                title="Enroll"
                onPress={() => {
                  const n = newTeam.trim();
                  if (!n) return;
                  setTeams([...teams, { name: n, sport: 'New team', code: `RIV-${n.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase()}`, athletes: 0, done: 0, active: 0 }]);
                  setNewTeam('');
                }}
                style={{ paddingHorizontal: 18 }}
              />
            </Row>
            <T kind="mute" style={{ fontSize: 12, marginTop: 6 }}>Each team gets its own join code and roster. Seats come from your one pool. You see progress and check-ins, never journals.</T>
          </Panel>

          <Panel>
            <Row>
              <View style={{ flex: 1 }}>
                <T kind="strong">{`Another ${BLOCK_SEATS} seats`}</T>
                <T kind="mute" style={{ fontSize: 13 }}>{`${money(BLOCK_PRICE)} · ${money(SEAT_PRICE)} a client · good for 12 months`}</T>
              </View>
            </Row>
            {bought ? (
              <T kind="strong" style={{ marginTop: 10, color: brand.volt }}>Checkout opens when RSF payments go live. Demo only: nothing was charged.</T>
            ) : (
              <BigButton title={`Buy ${BLOCK_SEATS} seats for ${money(BLOCK_PRICE)}`} onPress={() => setBought(true)} style={{ marginTop: 10 }} />
            )}
            <BigButton title="Client access and invites" tone="plain" onPress={() => router.push('/seats')} style={{ marginTop: 8, borderWidth: 1, borderColor: p.line }} />
          </Panel>
        </>
      ) : (
        <Panel>
          <MonoLabel style={{ marginBottom: 8 }}>How to become a partner</MonoLabel>
          {steps.map(([title, sub, done], i) => (
            <Row key={title} style={{ alignItems: 'flex-start', marginBottom: 10 }}>
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: done ? brand.volt : p.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.monoBold, color: done ? brand.black : p.ink }}>{done ? '✓' : i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <T kind="strong" style={{ fontSize: 15 }}>{title}</T>
                <T kind="mute" style={{ fontSize: 13 }}>{sub}</T>
              </View>
            </Row>
          ))}
        </Panel>
      )}

      <Panel tone="light">
        <MonoLabel color={brand.orange}>Your price, your margin</MonoLabel>
        <Text style={{ fontFamily: fonts.body, fontSize: 13, color: '#3d3d3a', marginTop: 4, marginBottom: 8 }}>
          {`What do you charge a client for your program with RSF included? (RSF's own price is ${money(INDIVIDUAL_PRICE)}.)`}
        </Text>
        <Input value={price} onChangeText={setPrice} placeholder="Your client price" keyboardType="number-pad" accessibilityLabel="Your client price" style={{ borderRadius: 14 }} />
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 16, color: brand.black, marginTop: 10 }}>
          {charge > SEAT_PRICE ? `You keep ${money(margin)} a client, ${money(margin * BLOCK_SEATS)} on a full block of ${BLOCK_SEATS}.` : `Seats cost you ${money(SEAT_PRICE)} each.`}
        </Text>
      </Panel>

      <Panel>
        <MonoLabel style={{ marginBottom: 8 }}>What partners get</MonoLabel>
        {[
          'All 8 modules, videos, worksheets and Year in Review for every client',
          'A client roster: progress, check-ins and module completion',
          'Clients join with your own code, no extra setup',
          'The RSF Certified Coach badge and the Coaches Toolkit',
          'The RSF Coaches community',
          'Client journals stay private to the athlete, always',
        ].map((x) => (
          <T key={x} style={{ fontSize: 14, marginBottom: 4 }}>{`✓  ${x}`}</T>
        ))}
      </Panel>

      {!isPartner ? (
        <Panel>
          <MonoLabel style={{ marginBottom: 8 }}>Apply</MonoLabel>
          {applied ? (
            <View style={{ borderRadius: 12, padding: 12, backgroundColor: 'rgba(202,214,50,0.16)' }}>
              <T kind="strong">Thanks. We review applications within 5 business days, then send your training link.</T>
              <T kind="mute" style={{ fontSize: 13 }}>Demo only: nothing was sent.</T>
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              <Input value={business} onChangeText={setBusiness} placeholder="Your coaching business" accessibilityLabel="Coaching business" style={{ borderRadius: 14 }} />
              <Input value={background} onChangeText={setBackground} placeholder="Your background and who you coach" multiline accessibilityLabel="Background" style={{ borderRadius: 14, minHeight: 90 }} />
              <BigButton title="Apply to be a partner" onPress={() => (business.trim() && background.trim() ? setApplied(true) : null)} style={{ opacity: business.trim() && background.trim() ? 1 : 0.5 }} />
            </View>
          )}
        </Panel>
      ) : null}
      <T kind="mute" style={{ fontSize: 12 }}>Demo only: no payment is taken. Partner terms are a draft.</T>
    </Screen>
  );
}
