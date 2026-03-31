import React, { ReactNode } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
  Platform,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { colors, spacing, radius, typography, shadow } from '../theme';
import { triggerLight, triggerSuccess } from '../utils/haptics';

type Variant = 'primary' | 'secondary' | 'green' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface PillButtonProps {
  children: ReactNode;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  hapticType?: 'light' | 'success';
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PillButton({
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  hapticType = 'light',
  style,
}: PillButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
  };

  const handlePress = () => {
    if (disabled || loading) return;
    if (hapticType === 'success') {
      triggerSuccess();
    } else {
      triggerLight();
    }
    onPress?.();
  };

  const containerStyle: ViewStyle[] = [
    styles.base,
    styles[`size_${size}`],
    styles[`variant_${variant}`],
    fullWidth ? styles.fullWidth : {},
    disabled || loading ? styles.disabled : {},
    style || {},
  ];

  return (
    <AnimatedPressable
      style={[containerStyle, animatedStyle]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' || variant === 'green' ? colors.textInverse : colors.brown}
          size="small"
        />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <View style={styles.iconLeft}>{icon}</View>
          )}
          <Text style={[styles.label, styles[`label_${variant}`], styles[`labelSize_${size}`]]}>
            {children}
          </Text>
          {icon && iconPosition === 'right' && (
            <View style={styles.iconRight}>{icon}</View>
          )}
        </>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    overflow: 'hidden',
  } as ViewStyle,

  fullWidth: {
    width: '100%',
  } as ViewStyle,

  disabled: {
    opacity: 0.45,
  } as ViewStyle,

  // ─── Sizes ───
  size_sm: {
    height: 40,
    paddingHorizontal: spacing[5],
  } as ViewStyle,

  size_md: {
    height: 52,
    paddingHorizontal: spacing[8],
  } as ViewStyle,

  size_lg: {
    height: 60,
    paddingHorizontal: spacing[10],
  } as ViewStyle,

  // ─── Variants ───
  variant_primary: {
    backgroundColor: colors.brown,
    ...Platform.select({
      web: { boxShadow: `0px 4px 12px rgba(101, 68, 35, 0.28)` } as ViewStyle,
      default: { shadowColor: colors.brown, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 12, elevation: 4 } as ViewStyle,
    }),
  } as ViewStyle,

  variant_secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    ...shadow.sm,
  } as ViewStyle,

  variant_green: {
    backgroundColor: colors.green,
    ...Platform.select({
      web: { boxShadow: `0px 4px 12px rgba(71, 153, 71, 0.30)` } as ViewStyle,
      default: { shadowColor: colors.green, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.30, shadowRadius: 12, elevation: 4 } as ViewStyle,
    }),
  } as ViewStyle,

  variant_ghost: {
    backgroundColor: 'transparent',
  } as ViewStyle,

  variant_danger: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: `${colors.terra}4D`,
  } as ViewStyle,

  // ─── Labels ───
  label: {
    letterSpacing: -0.2,
  } as TextStyle,

  label_primary: {
    color: colors.textInverse,
    fontWeight: typography.weight.semibold,
  } as TextStyle,

  label_secondary: {
    color: colors.brown,
    fontWeight: typography.weight.semibold,
  } as TextStyle,

  label_green: {
    color: colors.textInverse,
    fontWeight: typography.weight.semibold,
  } as TextStyle,

  label_ghost: {
    color: colors.textSecondary,
    fontWeight: typography.weight.medium,
  } as TextStyle,

  label_danger: {
    color: colors.terra,
    fontWeight: typography.weight.semibold,
  } as TextStyle,

  labelSize_sm: {
    fontSize: typography.size.sm,
  } as TextStyle,

  labelSize_md: {
    fontSize: typography.size.base,
  } as TextStyle,

  labelSize_lg: {
    fontSize: typography.size.md,
  } as TextStyle,

  iconLeft: {
    marginRight: spacing[2],
  } as ViewStyle,

  iconRight: {
    marginLeft: spacing[2],
  } as ViewStyle,
});
