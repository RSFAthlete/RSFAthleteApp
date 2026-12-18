import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { Button, Input, Logo, Segmented, T, usePalette } from '@/components/ui';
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

  const go = () => {
    signIn(role, coach ? 'Coach Davis' : 'Jordan Miles');
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: p.bg }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
        <Logo size={28} />
        <View style={{ backgroundColor: brand.blue, padding: 18, marginTop: 24, marginBottom: 20 }}>
          <T kind="kicker" style={{ color: brand.black }}>{coach ? 'Coach portal >>' : 'Athlete-owned >>'}</T>
          <T style={{ fontFamily: fonts.monoBold, fontSize: 24, lineHeight: 28, color: brand.black, textTransform: 'uppercase', marginTop: 6 }}>
            {coach ? 'See how far your athletes are getting' : 'Strength and conditioning for the mind'}
          </T>
        </View>

        <Segmented<Role>
          options={[
            ['athlete', "I'm an athlete"],
            ['coach', "I'm a coach"],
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

        <Button title={coach ? 'Sign in as coach' : 'Sign in'} onPress={go} style={{ marginTop: 18 }} />
        <T kind="mute" style={{ marginTop: 14, fontSize: 13 }}>
          {coach
            ? 'Demo: any email works. Real coach accounts are set up by invite, and coaches only see athletes on their own teams.'
            : 'Demo: any email works. Your coach can see your module progress and workouts, not your journal.'}
        </T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
