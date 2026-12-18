import { router } from 'expo-router';
import { View } from 'react-native';

import { Bar, Button, Card, Row, Screen, Section, Segmented, T } from '@/components/ui';
import { modules } from '@/lib/data';
import { Role, useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

export default function Profile() {
  const { role, setRole, signOut, progress, doneCount, workouts, minor, parentEmail, plan, partner, setPartner } = useStore();
  const athlete = role === 'athlete';
  const isPartner = role === 'coach' && partner;
  return (
    <Screen>
      <Row style={{ marginBottom: 16 }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: brand.orange, alignItems: 'center', justifyContent: 'center' }}>
          <T style={{ fontFamily: fonts.monoBold, fontSize: 22, color: brand.black }}>{athlete ? 'JM' : isPartner ? 'AR' : role === 'coach' ? 'CD' : 'PM'}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T kind="h">{athlete ? 'Jordan Miles' : isPartner ? 'Alex Rivera' : role === 'coach' ? 'Coach Davis' : 'Pat Miles'}</T>
          <T kind="mute">{athlete ? 'Midfielder · Class of 2027' : isPartner ? 'Partner coach · Rivera Performance' : role === 'coach' ? 'Head coach · Varsity Soccer' : 'Parent of Jordan Miles'}</T>
        </View>
      </Row>

      {athlete ? (
        <>
          <Row style={{ alignItems: 'stretch' }}>
            <Card style={{ flex: 1 }}><T kind="h">{`${doneCount}/8`}</T><T kind="mute">modules</T></Card>
            <Card style={{ flex: 1 }}><T kind="h">{String(workouts.length)}</T><T kind="mute">workouts logged</T></Card>
          </Row>
          <Section title="Module completion" />
          <Card>
            {modules.map((m) => (
              <Row key={m.id} style={{ marginVertical: 5 }}>
                <T kind="mute" style={{ width: 28 }}>{`M${m.id}`}</T>
                <View style={{ flex: 1 }}><Bar pct={progress[m.id] ?? 0} /></View>
              </Row>
            ))}
          </Card>
        </>
      ) : null}

      {athlete ? (
        <>
          <Section title="Account" />
          <Card>
            <T>{`Plan: ${plan === 'team' ? 'Team seat (Varsity Soccer)' : plan === 'individual' ? 'Individual' : 'Not purchased yet'}`}</T>
            <T kind="mute" style={{ marginTop: 4 }}>
              {minor ? `Under 18 · parent view linked${parentEmail ? ` to ${parentEmail}` : ''}` : '18 or older · no parent view'}
            </T>
          </Card>
        </>
      ) : null}

      <Section title="Groups" />
      <Card><T>{athlete ? 'Varsity Soccer' : isPartner ? 'Rivera Performance clients' : role === 'coach' ? 'Varsity Soccer, JV Soccer' : 'Varsity Soccer (parents)'}</T></Card>

      <Section title="Switch view (demo)" />
      <Segmented<Role | 'partner'>
        options={[
          ['athlete', 'Athlete'],
          ['coach', 'Coach'],
          ['partner', 'Partner'],
          ['parent', 'Parent'],
        ]}
        value={isPartner ? 'partner' : role}
        onChange={(r) => {
          setRole(r === 'partner' ? 'coach' : r);
          setPartner(r === 'partner');
          router.back();
        }}
      />
      <Button
        title="Sign out"
        variant="ghost"
        onPress={() => {
          signOut();
          router.replace('/sign-in');
        }}
        style={{ marginTop: 8 }}
      />
    </Screen>
  );
}
