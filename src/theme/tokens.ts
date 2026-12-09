import { Platform } from 'react-native';

// Prayatna: dark only. Near-black ground, ice-blue for the System's voice, antique gold for
// progress and the main action, saffron for "the next thing". The temple palette is for jaap,
// dhyan and the Gita: warmer plum-black and ivory.

export const c = {
  bg: '#0B0810',
  bgDeep: '#07050B',
  surface: '#141019',
  surfaceAlt: '#1E1A26',
  line: '#2A2433',
  text: '#EAF6FF',
  muted: '#8FA7BA',
  system: '#8FD3FF',
  systemDim: 'rgba(143,211,255,0.45)',
  windowBg: 'rgba(16,28,42,0.55)',
  primary: '#C3A469',
  onPrimary: '#1C1424',
  accent: '#E8893A',
  danger: '#FF8A7A',
  onDanger: '#1A0E10',
  success: '#8FD3FF',
};
export type Palette = typeof c;

export const temple = {
  bg: '#150E1B',
  surface: '#21182A',
  line: '#33283F',
  text: '#F3EBDD',
  muted: '#B9ACC4',
  gold: '#C3A469',
  saffron: '#E8893A',
};

export const radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;
export const space = (n: number) => n * 4;

/** Manrope / Space Grotesk on web; system sans on phones until fonts are bundled. */
export const fonts = {
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'Manrope, Inter, system-ui, sans-serif' }) as string,
  numeric: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: '"Space Grotesk", Manrope, system-ui, sans-serif' }) as string,
};

export const type = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '800' as const, fontFamily: fonts.sans, letterSpacing: -0.5 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '800' as const, fontFamily: fonts.sans },
  heading: { fontSize: 17, lineHeight: 24, fontWeight: '800' as const, fontFamily: fonts.sans },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const, fontFamily: fonts.sans },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '700' as const, fontFamily: fonts.sans },
  small: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const, fontFamily: fonts.sans },
  caption: { fontSize: 11, lineHeight: 15, fontWeight: '700' as const, fontFamily: fonts.sans, letterSpacing: 2.5 },
  number: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const, fontFamily: fonts.numeric },
  deva: { fontSize: 30, lineHeight: 46, fontWeight: '600' as const },
};
export type TypeName = keyof typeof type;
