import { Platform, ViewStyle, TextStyle } from 'react-native';

export const COLORS = {
  // Synapse Monolith Palette — Matte Obsidian, Warm Slate, Bone White, Surgical Vermilion & Volt Lime
  bg: '#090A0F',
  bgSecondary: '#0E1017',
  surface: '#13151E',
  surfaceSolid: '#13151E',
  surfaceElevated: '#1A1D29',
  glass: '#12141D',
  glassStrong: '#1A1D29',
  glassDark: '#07080C',

  // Hairline architectural rules
  border: 'rgba(242, 239, 233, 0.14)',
  borderHighlight: 'rgba(242, 239, 233, 0.34)',

  // Surgical accents (used intentionally for active links, combos, threats)
  primary: '#FF4D2E',       // Signal Vermilion
  primaryGlow: 'rgba(255, 77, 46, 0.35)',
  primaryLight: '#FF785E',
  volt: '#D9FF4D',          // Volt Lime (combos / overdrive / active telemetry)
  cyan: '#38BDF8',          // Optic Sky (precision / sonar / matched)
  cyanGlow: 'rgba(56, 189, 248, 0.35)',
  neonBlue: '#38BDF8',
  pink: '#FF4D2E',
  gold: '#D9FF4D',
  success: '#2EE59D',
  danger: '#FF3B5C',

  // Editorial typography
  textPrimary: '#F2EFE9',   // Warm Bone White
  textSecondary: '#9CA3B5', // Muted Ash
  textMuted: '#5E6475',
};

export const RADIUS = {
  xs: 2,
  sm: 4,
  md: 6,
  lg: 8,
  xl: 10,
  pill: 4, // Intentional sharp architectural chamfer instead of generic pills
};

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
});

export const TYPE: Record<string, TextStyle> = {
  micro: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: COLORS.textSecondary,
  },
  mono: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'],
  },
  display: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -1,
    color: COLORS.textPrimary,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: COLORS.textPrimary,
  },
};

export const WEB_BLUR: ViewStyle = {};

export const GLASS_CARD: ViewStyle = {
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: RADIUS.sm,
};

export const CONTENT_MAX_WIDTH = 980;
