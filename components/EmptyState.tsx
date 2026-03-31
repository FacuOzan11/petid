import React from 'react';
import { View, Text, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { colors, spacing, typography } from '../theme';
import { PillButton } from './PillButton';

interface EmptyStateAction {
  label: string;
  onPress: () => void;
}

interface EmptyStateProps {
  icon: string;
  title: string;
  subtitle?: string;
  action?: EmptyStateAction;
}

export function EmptyState({ icon, title, subtitle, action }: EmptyStateProps) {
  return (
    <Animated.View
      style={styles.container}
      entering={FadeIn.duration(400).delay(100)}
    >
      <Text style={styles.icon} accessibilityRole="image" accessibilityLabel="">
        {icon}
      </Text>

      <Text style={styles.title}>{title}</Text>

      {subtitle && (
        <Text style={styles.subtitle}>{subtitle}</Text>
      )}

      {action && (
        <View style={styles.actionWrapper}>
          <PillButton
            onPress={action.onPress}
            variant="primary"
            size="md"
            hapticType="light"
          >
            {action.label}
          </PillButton>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[8],
    gap: spacing[3],
  } as ViewStyle,

  icon: {
    fontSize: 56,
    lineHeight: 72,
    textAlign: 'center',
    marginBottom: spacing[2],
  } as TextStyle,

  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: typography.size.xl * typography.lineHeight.tight,
  } as TextStyle,

  subtitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.regular,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: typography.size.sm * typography.lineHeight.relaxed,
  } as TextStyle,

  actionWrapper: {
    marginTop: spacing[3],
  } as ViewStyle,
});
