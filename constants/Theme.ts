import { Platform, TextStyle } from 'react-native';

export type FontFamily = 'serif' | 'sans' | 'mono' | 'inter' | 'lora' | 'hand';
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
  inter: {
    '400': 'Inter_400Regular',
    '500': 'Inter_500Medium',
    '600': 'Inter_600SemiBold',
    '700': 'Inter_700Bold',
  },
  lora: {
    '400': 'Lora_400Regular',
    '500': 'Lora_500Medium',
    '600': 'Lora_600SemiBold',
    '700': 'Lora_700Bold',
  },
  hand: {
    '400': 'Caveat_400Regular',
    '500': 'Caveat_500Medium',
    '600': 'Caveat_600SemiBold',
    '700': 'Caveat_700Bold',
  },
} as const;

const WEB_STACKS: Record<FontFamily, string> = {
  serif: '"Fraunces", Georgia, serif',
  sans: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  inter: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  lora: '"Lora", Georgia, serif',
  hand: '"Caveat", cursive, sans-serif',
  mono: '"SpaceMono", ui-monospace, monospace',
};

const NATIVE_ITALIC_FONTS = {
  serif: {
    '400': 'Fraunces_400Regular_Italic',
    '500': 'Fraunces_400Regular_Italic',
    '600': 'Fraunces_700Bold_Italic',
    '700': 'Fraunces_700Bold_Italic',
  },
  sans: {
    '400': 'PlusJakartaSans_400Regular_Italic',
    '500': 'PlusJakartaSans_400Regular_Italic',
    '600': 'PlusJakartaSans_700Bold_Italic',
    '700': 'PlusJakartaSans_700Bold_Italic',
  },
  inter: {
    '400': 'Inter_400Regular_Italic',
    '500': 'Inter_400Regular_Italic',
    '600': 'Inter_700Bold_Italic',
    '700': 'Inter_700Bold_Italic',
  },
  lora: {
    '400': 'Lora_400Regular_Italic',
    '500': 'Lora_500Medium_Italic',
    '600': 'Lora_600SemiBold_Italic',
    '700': 'Lora_700Bold_Italic',
  },
  hand: {
    '400': 'Caveat_400Regular',
    '500': 'Caveat_500Medium',
    '600': 'Caveat_600SemiBold',
    '700': 'Caveat_700Bold',
  },
} as const;

export function font(family: FontFamily, weight: FontWeight = '400', italic = false): TextStyle {
  if (Platform.OS === 'web') {
    return italic
      ? { fontFamily: WEB_STACKS[family], fontWeight: weight, fontStyle: 'italic' }
      : { fontFamily: WEB_STACKS[family], fontWeight: weight };
  }
  if (family === 'mono') {
    return {
      fontFamily: 'SpaceMono',
      fontWeight: weight === '600' || weight === '700' ? 'bold' : 'normal',
      ...(italic ? { fontStyle: 'italic' as const } : null),
    };
  }
  const fontFamily = italic ? NATIVE_ITALIC_FONTS[family][weight] : NATIVE_FONTS[family][weight];
  if (family === 'hand' && italic) {
    return { fontFamily, fontWeight: 'normal', fontStyle: 'italic' };
  }
  return { fontFamily, fontWeight: 'normal', fontStyle: 'normal' };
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