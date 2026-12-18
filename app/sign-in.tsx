import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { BigButton } from '@/components/athletes';
import { Input, Logo, Segmented, T, usePalette } from '@/components/ui';
import { Role, useStore } from '@/lib/store';
import { brand, fonts } from '@/lib/theme';

// Demo sign-in. In production this calls Supabase Auth, and the role comes from the user's profile,
// so a coach account is created by invite and can't be picked by an athlete.
export default function SignIn() {
  const p = usePalette();
  const { signIn } = useStore();
  const [role, setRole] = useState<Role>('athlete');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const coach = role === 'coach';
  const parent = role === 'parent';

  const go = () => {
    signIn(role, coach ? 'Coach Davis' : parent ? 'Pat Miles' : 'Jordan Miles');
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
        <Logo size={28} />
        <View style={{ backgroundColor: p.card, borderRadius: 14, padding: 18, marginTop: 24, marginBottom: 20 }}>
          <T kind="label" style={{ color: brand.orange }}>{coach ? 'Coach dashboard' : parent ? 'Parent view' : 'Athlete-owned · coach-reinforced'}</T>
          <T style={{ fontFamily: fonts.bodyMedium, fontSize: 26, lineHeight: 31, color: p.ink, marginTop: 8 }}>
            {coach ? 'See how far your athletes are getting.' : parent ? "Follow your athlete's season." : 'Strength and conditioning for the mind.'}
          </T>
        </View>

        <Segmented<Role>
          options={[
            ['athlete', 'Athlete'],
            ['coach', 'Coach'],
            ['parent', 'Parent'],
          ]}
          value={role}
          onChange={setRole}
        />

        <View style={{ gap: 10, marginTop: 16 }}>
          <T kind="label">Email</T>
          <Input value={email} onChangeText={setEmail} placeholder={coach ? 'coach@school.org' : 'you@email.com'} autoCapitalize="none" keyboardType="email-address" accessibilityLabel="Email" />
          <T kind="label">Password</T>
          <Input value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry accessibilityLabel="Password" onSubmitEditing={go} />
        </View>

        <BigButton title={coach ? 'Sign in as coach' : parent ? 'Sign in as parent' : 'Sign in'} onPress={go} style={{ marginTop: 18 }} />
        <T kind="mute" style={{ marginTop: 14, fontSize: 13 }}>
          {coach
            ? 'Demo: any email works. Real coach accounts are set up by invite, and coaches only see athletes on their own teams.'
            : parent
              ? "Demo: any email works. Parents link to their athlete by invite and see progress, not the athlete's journal."
              : 'Demo: any email works. Your coach can see your module progress and workouts, not your journal.'}
          {parent ? '' : coach ? ' You join the RSF Coaches community when you sign up.' : ' You join the RSF Athletes community when you sign up.'}
        </T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
