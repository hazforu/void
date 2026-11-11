import { Platform, TextStyle } from 'react-native';

type FontFamily = 'serif' | 'sans' | 'mono';
type FontWeight = '400' | '500' | '600' | '700';

const NATIVE_FONTS = {
  serif: {
    '400': 'Fraunces_400Regular',
    '500': 'Fraunces_500Medium',
    '600': 'Fraunces_600SemiBold',
    '700': 'Fraunces_700Bold',
  },
  sans: {
    '400': 'PlusJakartaSans_400Regular',
    '500': 'PlusJakartaSans_500Medium',
    '600': 'PlusJakartaSans_600SemiBold',
    '700': 'PlusJakartaSans_700Bold',
  },
} as const;

const WEB_STACKS: Record<FontFamily, string> = {
  serif: '"Fraunces", Georgia, serif',
  sans: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  mono: '"SpaceMono", ui-monospace, monospace',
};

export function font(family: FontFamily, weight: FontWeight = '400'): TextStyle {
  if (Platform.OS === 'web') {
    return { fontFamily: WEB_STACKS[family], fontWeight: weight };
  }
  const fontFamily = family === 'mono' ? 'SpaceMono' : NATIVE_FONTS[family][weight];
  return { fontFamily, fontWeight: 'normal' };
}

export const Typography = {
  serif: Platform.OS === 'web' ? WEB_STACKS.serif : NATIVE_FONTS.serif['400'],
  sans: Platform.OS === 'web' ? WEB_STACKS.sans : NATIVE_FONTS.sans['400'],
  mono: Platform.OS === 'web' ? WEB_STACKS.mono : 'SpaceMono',
  size: {
    xs: 12,
    sm: 14,
    base: 16,
    md: 18,
    lg: 20,
    xl: 24,
    xxl: 30,
    display: 36,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
    spacious: 1.8,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  huge: 48,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 30,
  full: 9999,
};

export const Shadows = {
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 3,
  },
  gentle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
};