import { Archivo_300Light } from '@expo-google-fonts/archivo/300Light';
import { DMSans_300Light } from '@expo-google-fonts/dm-sans/300Light';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono/700Bold';
import { Poppins_800ExtraBold_Italic } from '@expo-google-fonts/poppins/800ExtraBold_Italic';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useScheme } from '@/components/ui';
import { StoreProvider } from '@/lib/store';
import { brand, colors, fonts, skyFor } from '@/lib/theme';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Archivo_300Light,
    DMSans_300Light,
    DMSans_400Regular,
    DMSans_500Medium,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
    Poppins_800ExtraBold_Italic,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <StoreProvider>
      <RootNav />
    </StoreProvider>
  );
}

function RootNav() {
  const scheme = useScheme();
  const p = colors[scheme];
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, primary: brand.orange, background: p.bg, card: p.bg, text: p.ink, border: p.line } };

  return (
    <ThemeProvider value={theme}>
      <Stack screenOptions={{ headerTitleStyle: { fontFamily: fonts.mono }, headerTintColor: p.ink, headerShadowVisible: false, headerStyle: { backgroundColor: skyFor().top } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="module/[id]" options={{ title: 'Module' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="toolkit" options={{ title: 'Coaches toolkit' }} />
        <Stack.Screen name="workout" options={{ title: '10-minute workout' }} />
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="athlete/[id]" options={{ title: 'Athlete' }} />
        <Stack.Screen name="store" options={{ title: 'RSF Store' }} />
        <Stack.Screen name="bot" options={{ title: 'RSF Bot' }} />
        <Stack.Screen name="rewards" options={{ title: 'Rewards' }} />
        <Stack.Screen name="training" options={{ title: 'Training' }} />
        <Stack.Screen name="portal" options={{ title: 'Community' }} />
        <Stack.Screen name="plans" options={{ title: 'Plans' }} />
        <Stack.Screen name="seats" options={{ title: 'Team access' }} />
        <Stack.Screen name="review" options={{ title: 'Year in Review' }} />
        <Stack.Screen name="org" options={{ title: 'Buy seats' }} />
        <Stack.Screen name="fundraiser" options={{ title: 'Team fundraiser' }} />
        <Stack.Screen name="partner" options={{ title: 'Partner program' }} />
      </Stack>
    </ThemeProvider>
  );
}
