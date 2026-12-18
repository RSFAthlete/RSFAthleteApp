// RSF brand tokens, from the RSF brand guidelines.
// Usage split: blue 40%, off-white 25%, black 20%, volt 10%, orange 3%, white 2%.
export const brand = {
  blue: '#25B1E3',
  offWhite: '#F6F8F5',
  volt: '#CAD632',
  orange: '#ED701B',
  black: '#212120',
  white: '#FFFFFF',
};

export const colors = {
  light: {
    bg: brand.offWhite,
    card: brand.white,
    ink: brand.black,
    mute: '#5E5E5B',
    line: '#DDE1DA',
  },
  dark: {
    bg: '#141416',
    card: 'rgba(24,24,27,0.78)',
    ink: brand.offWhite,
    mute: '#A9AAA5',
    line: 'rgba(255,255,255,0.08)',
  },
};

// Soft "sky" behind every screen. It follows the time of day: dawn, day (RSF blue), evening (blue warming to orange), night.
export type Sky = { phase: 'dawn' | 'day' | 'evening' | 'night'; top: string; gradient: string };
const skies: Record<Sky['phase'], Sky> = {
  dawn: { phase: 'dawn', top: '#2B3A5C', gradient: 'linear-gradient(180deg, #2B3A5C 0%, #4F4A78 18%, #9A6E86 36%, #D29474 50%, #6B4638 66%, #26211F 80%, #141416 100%)' },
  day: { phase: 'day', top: '#1C4A6E', gradient: 'linear-gradient(180deg, #1C4A6E 0%, #22628E 18%, #3B7EA6 34%, #5D8AA4 48%, #34495A 64%, #1E2328 80%, #141416 100%)' },
  evening: { phase: 'evening', top: '#1F3447', gradient: 'linear-gradient(180deg, #1F3447 0%, #33395A 18%, #5B4560 34%, #8E5C55 50%, #6A4436 62%, #26211F 78%, #141416 100%)' },
  night: { phase: 'night', top: '#0E1424', gradient: 'linear-gradient(180deg, #0E1424 0%, #18203C 22%, #252A4C 40%, #1E2036 58%, #17171F 78%, #141416 100%)' },
};
export function skyFor(hour = new Date().getHours()): Sky {
  if (hour >= 5 && hour < 8) return skies.dawn;
  if (hour >= 8 && hour < 17) return skies.day;
  if (hour >= 17 && hour < 20) return skies.evening;
  return skies.night;
}
export const sky = skyFor();

// Rounded, Apple-like geometry.
export const radius = { card: 24, button: 16, pill: 999 };

// Frosted glass on web (native ignores it and uses the translucent card color).
export const glass = { backdropFilter: 'blur(20px) saturate(140%)', WebkitBackdropFilter: 'blur(20px) saturate(140%)' } as object;

export type Palette = typeof colors.light;

// Web-safe stand-ins: JetBrains Mono for Config Mono (headlines),
// DM Sans (body, as in the guide), Poppins bold italic for ITC Avant Garde (accent),
// Archivo light for the wide "RSF" wordmark (Manifold Extd stand-in).
// Swap in the licensed brand fonts when available.
export const fonts = {
  mono: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
  body: 'DMSans_400Regular',
  bodyLight: 'DMSans_300Light',
  bodyMedium: 'DMSans_500Medium',
  accent: 'Poppins_800ExtraBold_Italic',
  wordmark: 'Archivo_300Light',
};

// Full-screen sky background, for screens that don't use <Screen>.
export const skyBg = { backgroundColor: '#141416', backgroundImage: sky.gradient } as object;
export const skyBgFor = (hour?: number) => ({ backgroundColor: '#141416', backgroundImage: skyFor(hour).gradient }) as object;
