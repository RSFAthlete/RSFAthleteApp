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

// Soft "sky" behind every screen: RSF blue at the top, warming toward orange, settling into near-black.
export const sky = {
  top: '#1F3447',
  gradient: 'linear-gradient(180deg, #1F3447 0%, #33395A 18%, #5B4560 34%, #8E5C55 50%, #6A4436 62%, #26211F 78%, #141416 100%)',
};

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
