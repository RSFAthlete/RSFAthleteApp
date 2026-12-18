import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { BigButton } from '@/components/athletes';
import { Input, Logo, Segmented, T, usePalette } from '@/components/ui';
import { loadSaved, signInReal, signUpReal } from '@/lib/backend';
import { backendOn } from '@/lib/config';
import { findCode } from '@/lib/pricing';
import { Role, useStore } from '@/lib/store';
import { brand, fonts, skyBgFor } from '@/lib/theme';

// Sign-in and sign-up with Supabase Auth (real accounts), plus "Explore the demo" with sample data.
// An athlete under 18 must give a parent's email (and under 13 needs parental consent before launch).
// Before launch: coach and parent roles should come by seat purchase or invite, not self-selection.
export default function SignIn() {
  const p = usePalette();
  const { signIn, hydrate } = useStore();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [role, setRole] = useState<Role>('athlete');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [minor, setMinor] = useState<'yes' | 'no'>('yes');
  const [parentEmail, setParentEmail] = useState('');
  const [access, setAccess] = useState<'code' | 'buy'>('code');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<'team' | 'partner'>('team');
  const coach = role === 'coach';
  const partner = coach && kind === 'partner';
  const parent = role === 'parent';
  const signUp = mode === 'up';

  const demo = () => {
    const fallback = partner ? 'Alex Rivera' : coach ? 'Coach Davis' : parent ? 'Pat Miles' : 'Jordan Miles';
    // A team fundraiser code still means buying the $239 program (the team gets 20%); any other code is a wholesale seat.
    const fundraiser = signUp && role === 'athlete' && access === 'code' ? findCode(code) : undefined;
    const covered = access === 'code' && !fundraiser;
    signIn(role, signUp && name.trim() ? name.trim() : fallback, role === 'athlete' && signUp ? { minor: minor === 'yes', parentEmail: parentEmail.trim(), plan: covered ? 'team' : 'none' } : { partner });
    if (fundraiser) router.replace({ pathname: '/plans', params: { code: fundraiser.code } });
    else router.replace(signUp && role === 'athlete' && access === 'buy' ? '/plans' : signUp && partner ? '/partner' : '/');
  };

  const go = async () => {
    setError('');
    setInfo('');
    if (signUp && role === 'athlete' && minor === 'yes' && !parentEmail.includes('@')) {
      setError("Athletes under 18 need a parent's email. We'll send them an invite to the parent view.");
      return;
    }
    if (!backendOn) return demo();
    if (!email.includes('@')) return setError('Enter your email.');
    if (password.length < 8) return setError('Use a password with at least 8 characters.');
    if (signUp && !name.trim()) return setError('Enter your first and last name.');
    setBusy(true);
    try {
      if (signUp) {
        const { needsConfirm } = await signUpReal(email, password, { full_name: name.trim(), role, ...(partner ? { coach_kind: 'partner' } : {}), ...(role === 'athlete' && minor === 'yes' ? { parent_email: parentEmail.trim() } : {}) });
        if (needsConfirm) {
          setMode('in');
          setInfo(`Almost there. We sent a link to ${email.trim()}. Tap it to confirm your email, then sign in here.`);
          return;
        }
      }
      const prof = await signInReal(email, password);
      const saved = await loadSaved();
      // A real account starts from its own saved data, not the demo's sample history.
      hydrate({ progress: saved?.progress ?? {}, entries: saved?.entries ?? [], checkIns: [], xp: 0, journal: {}, workouts: [], myDay: { date: '', done: [] }, cart: {}, minor: role === 'athlete' && signUp ? minor === 'yes' : false, parentEmail: signUp ? parentEmail.trim() : '', plan: signUp && role === 'athlete' && (access === 'buy' || findCode(code)) ? 'none' : 'team' });
      // Partner status will come from profiles.partner_status (migration 0008) once it is applied.
      signIn(prof.role, prof.full_name, { partner: prof.role === 'coach' && partner });
      const fundraiser = signUp && prof.role === 'athlete' && access === 'code' ? findCode(code) : undefined;
      if (fundraiser) router.replace({ pathname: '/plans', params: { code: fundraiser.code } });
      else router.replace(signUp && prof.role === 'athlete' && access === 'buy' ? '/plans' : signUp && partner ? '/partner' : '/');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const title = partner ? 'RSF partner coach' : coach ? 'Coaches Corner' : parent ? 'Parent view' : 'Athlete-owned · coach-reinforced';
  const line = partner ? 'Bring RSF into your own coaching.' : coach ? 'See how far your athletes are getting.' : parent ? "Follow your athlete's season." : 'Strength and conditioning for the mind.';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[{ flex: 1 }, skyBgFor()]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
        <Logo size={30} tagline />
        <View style={{ backgroundColor: p.card, borderRadius: 14, padding: 18, marginTop: 24, marginBottom: 20 }}>
          <T kind="label" style={{ color: brand.orange }}>{title}</T>
          <T style={{ fontFamily: fonts.bodyMedium, fontSize: 26, lineHeight: 31, color: p.ink, marginTop: 8 }}>{line}</T>
        </View>

        <Segmented<Role>
          options={[
            ['athlete', 'Athlete'],
            ['coach', 'Coach'],
            ['parent', 'Parent'],
          ]}
          value={role}
          onChange={(r) => {
            setRole(r);
            setError('');
          }}
        />
        {coach ? (
          <Segmented<'team' | 'partner'>
            options={[
              ['team', 'Team coach'],
              ['partner', 'Partner coach'],
            ]}
            value={kind}
            onChange={setKind}
          />
        ) : null}

        <View style={{ gap: 10, marginTop: 8 }}>
          {signUp ? (
            <>
              <T kind="label">Full name</T>
              <Input value={name} onChangeText={setName} placeholder="First and last name" accessibilityLabel="Full name" />
            </>
          ) : null}
          <T kind="label">Email</T>
          <Input value={email} onChangeText={setEmail} placeholder={partner ? 'you@yourcoaching.com' : coach ? 'coach@school.org' : 'you@email.com'} autoCapitalize="none" keyboardType="email-address" accessibilityLabel="Email" />
          <T kind="label">Password</T>
          <Input value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry accessibilityLabel="Password" onSubmitEditing={go} />

          {signUp && role === 'athlete' ? (
            <>
              <T kind="label" style={{ marginTop: 6 }}>Are you under 18?</T>
              <Segmented options={[['yes', 'Yes'], ['no', 'No, 18+']]} value={minor} onChange={setMinor} />
              {minor === 'yes' ? (
                <>
                  <T kind="label">{"Parent or guardian's email"}</T>
                  <Input value={parentEmail} onChangeText={(t) => { setParentEmail(t); setError(''); }} placeholder="parent@email.com" autoCapitalize="none" keyboardType="email-address" accessibilityLabel="Parent email" />
                  <T kind="mute" style={{ fontSize: 12 }}>{"Your parent gets the parent view: your progress and points, never your journal."}</T>
                </>
              ) : null}
              <T kind="label" style={{ marginTop: 6 }}>How are you joining?</T>
              <Segmented options={[['code', 'Team code'], ['buy', 'Buy my own']]} value={access} onChange={setAccess} />
              {access === 'code' ? <Input value={code} onChangeText={setCode} placeholder="Code from your team, club or coach" autoCapitalize="characters" accessibilityLabel="Team code" /> : null}
            </>
          ) : null}
          {signUp && parent ? <T kind="mute" style={{ fontSize: 13 }}>Parents join from the invite their athlete sends. Use the email that got the invite.</T> : null}
          {signUp && coach && !partner ? <T kind="mute" style={{ fontSize: 13 }}>After signing up you can buy team seats and hand them out with a team code.</T> : null}
          {signUp && partner ? <T kind="mute" style={{ fontSize: 13 }}>For independent mental performance coaches. Next you apply to the partner program: RSF Certified Coach training, a partner agreement, then your first 50 seats.</T> : null}
        </View>

        {error ? <T style={{ color: brand.orange, marginTop: 12, fontSize: 14 }}>{error}</T> : null}
        {info ? <T style={{ color: brand.volt, marginTop: 12, fontSize: 14 }}>{info}</T> : null}
        <BigButton title={busy ? 'One moment…' : signUp ? 'Create account' : 'Sign in'} onPress={busy ? () => {} : go} style={{ marginTop: 18 }} />

        <Pressable onPress={() => { setMode(signUp ? 'in' : 'up'); setError(''); }} accessibilityRole="button" style={{ alignSelf: 'center', marginTop: 14, padding: 6 }}>
          <Text style={{ fontFamily: fonts.bodyMedium, color: p.ink }}>
            {signUp ? 'Have an account? ' : 'New to RSF Athlete? '}
            <Text style={{ color: brand.orange }}>{signUp ? 'Sign in' : 'Create an account'}</Text>
          </Text>
        </Pressable>
        {backendOn ? (
          <Pressable onPress={demo} accessibilityRole="button" style={{ alignSelf: 'center', marginTop: 6, padding: 6 }}>
            <Text style={{ fontFamily: fonts.body, fontSize: 13, color: p.mute }}>{`Explore the ${partner ? 'partner coach' : coach ? 'coach' : parent ? 'parent' : 'athlete'} demo with sample data ›`}</Text>
          </Pressable>
        ) : null}
        <T kind="mute" style={{ marginTop: 10, fontSize: 12, textAlign: 'center' }}>
          {`${backendOn ? '' : 'Demo: any email works. '}${parent ? 'Parents see progress, never journals.' : coach ? 'Coaches join the RSF Coaches community.' : 'Athletes join the RSF Athletes community.'}`}
        </T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
