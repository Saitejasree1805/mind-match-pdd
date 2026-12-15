import { Platform } from 'react-native';

export const SPATIAL_ASSETS = {
  roomVideo:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261118_005751_ccbea518-0364-45d9-8951-be0c8e36bd0a.mp4',
  roomStill:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005657_e8371ddf-b918-4539-b7c2-07cd5010e4e6.png&w=1920&q=85',
  feeds: {
    kitchen:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_23f1bd6a-f11f-492b-99af-c726f290bb4e.png&w=1100&q=85',
    bathroom:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_c18141e3-13e9-4ca0-b182-094207ea14b2.png&w=1100&q=85',
    bedroom:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005652_b7c02446-6122-4a60-bf93-2f968214b55e.png&w=1100&q=85',
  },
  tracks: [
    {
      id: 'slow-bloom',
      title: 'Slow Bloom',
      artist: 'Nami',
      duration: 204,
      art: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_8b53b6f2-a379-434c-9c37-3766a3c6ae3f.png&w=400&q=85',
    },
    {
      id: 'sea-glass',
      title: 'Sea Glass',
      artist: 'Oda Marin',
      duration: 188,
      art: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_bd9be7e9-7cc8-4336-9688-ba74f5a13e75.png&w=400&q=85',
    },
    {
      id: 'fern-light',
      title: 'Fern Light',
      artist: 'Juniper',
      duration: 219,
      art: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_60c08159-38f9-4ed3-a13d-e9c65cee4f7b.png&w=400&q=85',
    },
  ],
};

export const COLORS = {
  // Spatial Frosted Glass & Atmospheric Canvas
  bg: '#161813',
  bgSecondary: 'rgba(86, 90, 82, 0.38)',
  surface: 'rgba(255, 255, 255, 0.085)',
  surfaceSolid: 'rgba(42, 46, 40, 0.88)',
  surfaceElevated: 'rgba(255, 255, 255, 0.14)',
  glass: 'rgba(86, 90, 82, 0.38)',
  glassStrong: 'rgba(255, 255, 255, 0.16)',
  glassDark: 'rgba(27, 26, 20, 0.56)',

  // Spatial Borders
  border: 'rgba(255, 255, 255, 0.16)',
  borderHighlight: 'rgba(142, 240, 214, 0.55)',

  // HAVEN Mint, Teal & Soft Lime Accents
  lime: '#E3FBB0',
  mint: '#8EF0D6',
  m2: '#7EE8D0',
  primary: '#3CC4B4', // Teal CTA
  cyan: '#8EF0D6', // Mint Glow
  volt: '#E3FBB0', // Soft Lime
  pink: '#7EE8D0', // Aqua Mint
  gold: '#E3FBB0',
  success: '#27F5A5',
  danger: '#FF5C77',

  // Typography
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.72)',
  textMuted: 'rgba(255, 255, 255, 0.52)',
  darkInk: '#142622',
};

export const RADIUS = {
  xs: 10,
  sm: 14,
  md: 20,
  lg: 28,
  xl: 42,
  pill: 999,
};

export const FONT_FAMILY = Platform.select({
  web: "'Manrope', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  default: undefined,
});

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
});

export const TYPE = {
  micro: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 0.9,
    textTransform: 'uppercase' as const,
    color: COLORS.textSecondary,
    ...(FONT_FAMILY ? { fontFamily: FONT_FAMILY } : {}),
  },
  mono: {
    fontFamily: MONO_FONT,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
  },
  display: {
    fontSize: 38,
    fontWeight: '700' as const,
    letterSpacing: -1,
    lineHeight: 42,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
    ...(FONT_FAMILY ? { fontFamily: FONT_FAMILY } : {}),
  },
  heading: {
    fontSize: 22,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
    color: COLORS.textPrimary,
    ...(FONT_FAMILY ? { fontFamily: FONT_FAMILY } : {}),
  },
};

export const GLASS_CARD = {
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: RADIUS.lg,
};

export const CONTENT_MAX_WIDTH = 1118;
