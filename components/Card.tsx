import React, { ReactNode } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { colors, radius, spacing, shadow } from '../theme';
import { triggerLight } from '../utils/haptics';

type Variant = 'default' | 'elevated' | 'flat' | 'warm';
type Padding = 'none' | 'sm' | 'md' | 'lg';

interface CardProps {
  children: ReactNode;
  variant?: Variant;
  padding?: Padding;
  onPress?: () => void;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({
  children,
  variant = 'default',
  padding = 'md',
  onPress,
  style,
}: CardProps) {
  const scale = useSharedValue(1);
  const elevation = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: elevation.value }],
  }));

  const handlePressIn = () => {
    if (!onPress) return;
    scale.value = withSpring(0.98, { damping: 15 });
    elevation.value = withSpring(0, { damping: 15 });
  };

  const handlePressOut = () => {
    if (!onPress) return;
    scale.value = withSpring(1, { damping: 12 });
    elevation.value = withSpring(0, { damping: 12 });
  };

  const handlePress = () => {
    if (!onPress) return;
    triggerLight();
    onPress();
  };

  const containerStyles: ViewStyle[] = [
    styles.base,
    styles[`variant_${variant}`],
    styles[`pad_${padding}`],
    style || {},
  ];

  if (onPress) {
    return (
      <AnimatedPressable
        style={[containerStyles, animatedStyle]}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
      >
        {children}
      </AnimatedPressable>
    );
  }

  return (
    <View style={containerStyles}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.xl,
    overflow: 'hidden',
  } as ViewStyle,

  // ─── Variants ───
  variant_default: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.sm,
  } as ViewStyle,

  variant_elevated: {
    backgroundColor: colors.surface,
    ...shadow.md,
  } as ViewStyle,

  variant_flat: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  } as ViewStyle,

  variant_warm: {
    backgroundColor: colors.surfaceWarm,
    borderWidth: 1,
    borderColor: colors.beige,
    ...shadow.sm,
  } as ViewStyle,

  // ─── Padding ───
  pad_none: { padding: 0 } as ViewStyle,
  pad_sm:   { padding: spacing[4] } as ViewStyle,
  pad_md:   { padding: spacing[6] } as ViewStyle,
  pad_lg:   { padding: spacing[8] } as ViewStyle,
});
