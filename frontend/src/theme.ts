import { Platform, ViewStyle } from 'react-native';

export const COLORS = {
  bg: '#050711',
  bgSecondary: '#0B1020',
  surface: 'rgba(17, 26, 46, 0.82)',
  surfaceSolid: '#111A2E',
  glass: 'rgba(17, 26, 46, 0.64)',
  glassStrong: 'rgba(38, 124, 255, 0.14)',
  glassDark: 'rgba(5, 7, 17, 0.78)',
  border: 'rgba(0, 229, 255, 0.22)',
  borderHighlight: 'rgba(0, 229, 255, 0.48)',
  primary: '#9B5CFF',
  primaryGlow: 'rgba(155, 92, 255, 0.45)',
  primaryLight: '#C026FF',
  neonBlue: '#267CFF',
  cyan: '#00E5FF',
  cyanGlow: 'rgba(0, 229, 255, 0.4)',
  pink: '#C026FF',
  gold: '#f59e0b',
  success: '#27F5A5',
  danger: '#FF365D',
  textPrimary: '#F4F7FF',
  textSecondary: '#8995B2',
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
  shadowOpacity: 0.45,
  shadowRadius: 24,
  elevation: 8,
  ...WEB_BLUR,
};

export const CONTENT_MAX_WIDTH = 860;
