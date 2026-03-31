import React, { useEffect } from 'react';
import { Pressable, Text, View, StyleSheet, type ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  cancelAnimation,
} from 'react-native-reanimated';
import { colors, spacing, radius, typography } from '../theme';
import { triggerSelection } from '../utils/haptics';

interface StatusBadgeProps {
  status: 'safe' | 'missing';
  onToggle?: () => void;
}

export function StatusBadge({ status, onToggle }: StatusBadgeProps) {
  const isSafe = status === 'safe';
  const dotScale = useSharedValue(1);

  useEffect(() => {
    if (!isSafe) {
      // Pulsing animation for missing status
      dotScale.value = withRepeat(
        withSequence(
          withTiming(1.6, { duration: 700 }),
          withTiming(1, { duration: 700 }),
        ),
        -1,
        false,
      );
    } else {
      cancelAnimation(dotScale);
      dotScale.value = withTiming(1, { duration: 200 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSafe]);

  const dotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale.value }],
    opacity: isSafe ? 1 : dotScale.value > 1.3 ? 0.7 : 1,
  }));

  const handlePress = () => {
    triggerSelection();
    onToggle?.();
  };

  return (
    <Pressable
      style={[
        styles.badge,
        isSafe ? styles.badge_safe : styles.badge_missing,
      ]}
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Status: ${isSafe ? 'Safe' : 'Missing'}. Tap to change.`}
    >
      <Animated.View
        style={[
          styles.dot,
          isSafe ? styles.dot_safe : styles.dot_missing,
          dotStyle,
        ]}
      />
      <Text style={[styles.label, isSafe ? styles.label_safe : styles.label_missing]}>
        {isSafe ? 'Safe' : 'Missing'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  } as ViewStyle,

  badge_safe: {
    backgroundColor: colors.safeBg,
  } as ViewStyle,

  badge_missing: {
    backgroundColor: colors.missingBg,
  } as ViewStyle,

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  } as ViewStyle,

  dot_safe: {
    backgroundColor: colors.safe,
  } as ViewStyle,

  dot_missing: {
    backgroundColor: colors.missing,
  } as ViewStyle,

  label: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
  },

  label_safe: {
    color: colors.safe,
  },

  label_missing: {
    color: colors.missing,
  },
});
