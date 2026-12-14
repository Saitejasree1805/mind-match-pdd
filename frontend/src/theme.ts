import { Platform } from 'react-native';

export const COLORS = {
  // Clean Daylight Studio Canvas
  bg: '#F4F6FB',
  bgSecondary: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceSolid: '#FFFFFF',
  surfaceElevated: '#EEF2FF',
  glass: 'rgba(255, 255, 255, 0.92)',
  glassStrong: '#FFFFFF',
  glassDark: '#E2E8F0',

  // Crisp Tactile Borders
  border: '#E2E8F0',
  borderHighlight: '#C7D2FE',

  // Vibrant Studio Game Accents
  primary: '#4F46E5', // Electric Indigo CTA
  volt: '#F59E0B', // Warm Amber
  cyan: '#0EA5E9', // Ocean Sky
  pink: '#8B5CF6', // Royal Violet
  gold: '#F59E0B',
  success: '#10B981', // Emerald
  danger: '#F43F5E', // Coral Rose

  // High-Contrast Ink Typography
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
};

export const RADIUS = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 26,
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
    letterSpacing: 0.9,
    textTransform: 'uppercase' as const,
    color: COLORS.textSecondary,
  },
  mono: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
  },
  display: {
    fontSize: 40,
    fontWeight: '900' as const,
    letterSpacing: -1,
    lineHeight: 44,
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
  borderWidth: 1.5,
  borderBottomWidth: 4,
  borderColor: COLORS.border,
  borderRadius: RADIUS.lg,
};

export const CONTENT_MAX_WIDTH = 1040;
