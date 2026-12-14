import { Platform } from 'react-native';

export const COLORS = {
  // Deep Bioluminescent Abyss
  bg: '#040614',
  bgSecondary: '#080D24',
  surface: 'rgba(15, 22, 50, 0.78)',
  surfaceSolid: '#0F1632',
  surfaceElevated: '#17214A',
  glass: 'rgba(18, 27, 62, 0.72)',
  glassStrong: 'rgba(24, 35, 78, 0.90)',
  glassDark: 'rgba(4, 6, 20, 0.92)',

  // Prismatic Borders
  border: 'rgba(130, 170, 255, 0.18)',
  borderHighlight: 'rgba(0, 255, 163, 0.42)',

  // Chromatic Prismatic Accents
  primary: '#00FFA3', // Electric Mint CTA
  volt: '#FFB800', // Solar Amber
  cyan: '#00E5FF', // Plasma Cyan
  pink: '#A855F7', // Hyper Violet
  gold: '#FFD166',
  success: '#00FFA3',
  danger: '#FF477E',

  // Typography
  textPrimary: '#F5F8FF',
  textSecondary: '#A3B3D9',
  textMuted: '#63749E',
};

export const RADIUS = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
};

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
});

export const TYPE = {
  micro: {
    fontSize: 11,
    fontWeight: '800' as const,
    letterSpacing: 1.2,
    textTransform: 'uppercase' as const,
    color: COLORS.textSecondary,
  },
  mono: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
  },
  display: {
    fontSize: 42,
    fontWeight: '900' as const,
    letterSpacing: -1.2,
    lineHeight: 46,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
  },
  heading: {
    fontSize: 24,
    fontWeight: '900' as const,
    letterSpacing: -0.4,
    color: COLORS.textPrimary,
  },
};

export const GLASS_CARD = {
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: RADIUS.lg,
};

export const CONTENT_MAX_WIDTH = 1040;
