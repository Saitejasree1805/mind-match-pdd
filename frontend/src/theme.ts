import { Platform, ViewStyle } from 'react-native';

export const COLORS = {
  bg: '#050814',
  surface: 'rgba(18, 25, 48, 0.72)',
  surfaceSolid: '#0e152b',
  glass: 'rgba(255, 255, 255, 0.07)',
  glassStrong: 'rgba(255, 255, 255, 0.12)',
  glassDark: 'rgba(10, 15, 34, 0.68)',
  border: 'rgba(255, 255, 255, 0.16)',
  borderHighlight: 'rgba(255, 255, 255, 0.28)',
  primary: '#7c3aed',
  primaryGlow: 'rgba(124, 58, 237, 0.45)',
  primaryLight: '#c4b5fd',
  cyan: '#06b6d4',
  cyanGlow: 'rgba(6, 182, 212, 0.4)',
  pink: '#ec4899',
  gold: '#f59e0b',
  success: '#10b981',
  danger: '#ef4444',
  textPrimary: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#64748b',
};

export const RADIUS = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
};

export const WEB_BLUR: ViewStyle =
  Platform.OS === 'web'
    ? ({
        backdropFilter: 'blur(24px) saturate(180%)',
        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
      } as any)
    : {};

export const GLASS_CARD: ViewStyle = {
  backgroundColor: COLORS.glass,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderTopColor: COLORS.borderHighlight,
  borderRadius: RADIUS.xl,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: 0.35,
  shadowRadius: 24,
  elevation: 8,
  ...WEB_BLUR,
};

export const CONTENT_MAX_WIDTH = 680;
