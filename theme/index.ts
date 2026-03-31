/**
 * PetID Design System — React Native Tokens
 * Single source of truth for all visual values.
 */

import { Platform } from 'react-native';
import type { ViewStyle } from 'react-native';

export const colors = {
  // Backgrounds
  bg:           '#F7F4F0',
  bgAlt:        '#EDE8E1',
  surface:      '#FFFFFF',
  surfaceWarm:  '#F2EDE6',
  border:       '#DDD5C8',

  // Brand palette
  brown:        '#4A3728',
  brownLight:   '#7A5C48',
  green:        '#3D6B4F',
  greenLight:   '#5A8C6A',
  terra:        '#C4714A',
  terraLight:   '#D9906E',
  beige:        '#E8D9C5',
  beigeDark:    '#C8B49A',

  // Text
  textPrimary:   '#2C2018',
  textSecondary: '#7A6A5A',
  textMuted:     '#A89880',
  textInverse:   '#FFFFFF',

  // Semantic
  safe:       '#3D6B4F',
  missing:    '#C4714A',
  safeBg:     '#EBF4EE',
  missingBg:  '#FAF0EA',
} as const;

export const spacing = {
  1:  4,
  2:  8,
  3:  12,
  4:  16,
  5:  20,
  6:  24,
  8:  32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
} as const;

export const radius = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   24,
  '2xl': 32,
  full: 999,
} as const;

export const typography = {
  size: {
    xs:   12,
    sm:   14,
    base: 16,
    md:   18,
    lg:   20,
    xl:   24,
    '2xl': 32,
    '3xl': 40,
  },
  weight: {
    regular:  '400' as const,
    medium:   '500' as const,
    semibold: '600' as const,
    bold:     '700' as const,
  },
  lineHeight: {
    tight:   1.2,
    normal:  1.5,
    relaxed: 1.625,
    loose:   1.8,
  },
} as const;

// ─── Shadow tokens ─────────────────────────────────────────────────────────────
// On web: use CSS boxShadow (shadow* props are deprecated in React Native Web).
// On native: use shadow* + elevation for iOS/Android.
const makeShadow = (
  offsetY: number,
  blur: number,
  opacity: number,
  elevation: number,
): ViewStyle =>
  Platform.select({
    web: {
      boxShadow: `0px ${offsetY}px ${blur}px rgba(44, 32, 24, ${opacity})`,
    } as ViewStyle,
    default: {
      shadowColor: '#2C2018',
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: blur,
      elevation,
    },
  }) as ViewStyle;

export const shadow = {
  sm: makeShadow(1,  3,  0.06, 2),
  md: makeShadow(4,  12, 0.08, 4),
  lg: makeShadow(8,  24, 0.10, 8),
  xl: makeShadow(16, 40, 0.12, 12),
};
