import React from 'react';
import { View, Text, Pressable, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, typography, shadow } from '../theme';
import type { LocalBusiness, BusinessCategory } from '../types';

interface LocaleCardProps {
  business: LocalBusiness;
  onPress?: () => void;
}

interface CategoryMeta {
  emoji: string;
  label: string;
  badgeBg: string;
  badgeColor: string;
}

const CATEGORY_META: Record<BusinessCategory, CategoryMeta> = {
  veterinaria: {
    emoji: '🩺',
    label: 'Veterinaria',
    badgeBg: colors.safeBg,
    badgeColor: colors.green,
  },
  hotel: {
    emoji: '🏨',
    label: 'Hotel',
    badgeBg: '#EEF2FF',
    badgeColor: '#4F46E5',
  },
  paseador: {
    emoji: '🐕',
    label: 'Paseador',
    badgeBg: '#FEF9EE',
    badgeColor: '#B45309',
  },
  petshop: {
    emoji: '🛍️',
    label: 'Pet Shop',
    badgeBg: colors.missingBg,
    badgeColor: colors.terra,
  },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function LocaleCard({ business, onPress }: LocaleCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!onPress) return;
    scale.value = withSpring(0.97, { damping: 14, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
  };

  const meta = CATEGORY_META[business.category];

  return (
    <AnimatedPressable
      style={[styles.card, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${business.name}, ${meta.label}, ${business.city}`}
    >
      {/* Header row */}
      <View style={styles.header}>
        {/* Category icon */}
        <View style={[styles.iconContainer, { backgroundColor: meta.badgeBg }]}>
          <Text style={styles.categoryEmoji}>{meta.emoji}</Text>
        </View>

        <View style={styles.headerInfo}>
          {/* Badges row */}
          <View style={styles.badgesRow}>
            {/* Category badge */}
            <View style={[styles.categoryBadge, { backgroundColor: meta.badgeBg }]}>
              <Text style={[styles.categoryBadgeText, { color: meta.badgeColor }]}>
                {meta.label}
              </Text>
            </View>

            {/* Promoted badge */}
            {business.is_promoted && (
              <View style={styles.promotedBadge}>
                <Ionicons name="star" size={10} color={colors.terra} />
                <Text style={styles.promotedText}>Promovido</Text>
              </View>
            )}
          </View>

          {/* Business name */}
          <Text style={styles.businessName} numberOfLines={2}>
            {business.name}
          </Text>
        </View>

        {onPress && (
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        )}
      </View>

      {/* City tag */}
      <View style={styles.cityRow}>
        <Ionicons name="location-outline" size={13} color={colors.textMuted} />
        <Text style={styles.cityText} numberOfLines={1}>
          {business.city}
        </Text>
      </View>

      {/* Address */}
      {business.address && (
        <View style={styles.metaRow}>
          <Ionicons name="map-outline" size={13} color={colors.textMuted} />
          <Text style={styles.metaText} numberOfLines={2}>
            {business.address}
          </Text>
        </View>
      )}

      {/* Phone */}
      {business.phone && (
        <View style={styles.metaRow}>
          <Ionicons name="call-outline" size={13} color={colors.textMuted} />
          <Text style={styles.metaText} numberOfLines={1}>
            {business.phone}
          </Text>
        </View>
      )}

      {/* Description */}
      {business.description && (
        <Text style={styles.description} numberOfLines={2}>
          {business.description}
        </Text>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing[4],
    gap: spacing[2],
    ...shadow.sm,
  } as ViewStyle,

  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
  } as ViewStyle,

  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  } as ViewStyle,

  categoryEmoji: {
    fontSize: 24,
  } as TextStyle,

  headerInfo: {
    flex: 1,
    gap: spacing[1],
  } as ViewStyle,

  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
    alignItems: 'center',
  } as ViewStyle,

  categoryBadge: {
    borderRadius: radius.full,
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
  } as ViewStyle,

  categoryBadgeText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  } as TextStyle,

  promotedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: radius.full,
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    backgroundColor: colors.missingBg,
    borderWidth: 1,
    borderColor: colors.terra + '40',
  } as ViewStyle,

  promotedText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.terra,
  } as TextStyle,

  businessName: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    lineHeight: typography.size.base * typography.lineHeight.tight,
  } as TextStyle,

  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  } as ViewStyle,

  cityText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
    color: colors.textSecondary,
  } as TextStyle,

  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[1],
  } as ViewStyle,

  metaText: {
    fontSize: typography.size.xs,
    color: colors.textMuted,
    fontWeight: typography.weight.regular,
    flex: 1,
  } as TextStyle,

  description: {
    fontSize: typography.size.sm,
    color: colors.textSecondary,
    lineHeight: typography.size.sm * typography.lineHeight.relaxed,
    marginTop: spacing[1],
  } as TextStyle,
});
