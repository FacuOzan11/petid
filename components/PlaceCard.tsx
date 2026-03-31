import React from 'react';
import { View, Text, StyleSheet, Pressable, type ViewStyle, type TextStyle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, typography, shadow } from '../theme';
import type { Place, ServiceType } from '../types';

interface PlaceCardProps {
  place: Place;
  onPress?: () => void;
}

interface ServiceMeta {
  emoji: string;
  label: string;
  accent: string;
  accentBg: string;
}

const SERVICE_META: Record<ServiceType, ServiceMeta> = {
  veterinaria:  { emoji: '🩺', label: 'Veterinaria',   accent: colors.green,       accentBg: colors.safeBg },
  paseador:     { emoji: '🐕', label: 'Paseador',      accent: '#B45309',           accentBg: '#FEF9EE' },
  hotel_canino: { emoji: '🏨', label: 'Hotel Canino',  accent: '#4F46E5',           accentBg: '#EEF2FF' },
  pet_shop:     { emoji: '🛍️', label: 'Pet Shop',      accent: colors.terra,       accentBg: colors.missingBg },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PlaceCard({ place, onPress }: PlaceCardProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const meta = SERVICE_META[place.service_type];

  const stars = Math.round(place.rating * 2) / 2; // round to nearest 0.5

  return (
    <AnimatedPressable
      style={[styles.card, animatedStyle]}
      onPress={onPress}
      onPressIn={() => { if (onPress) scale.value = withSpring(0.97, { damping: 14, stiffness: 300 }); }}
      onPressOut={() => { scale.value = withSpring(1, { damping: 12, stiffness: 200 }); }}
      disabled={!onPress}
      accessibilityRole="button"
    >
      {/* Top row: icon + category badge */}
      <View style={styles.topRow}>
        <View style={[styles.iconBox, { backgroundColor: meta.accentBg }]}>
          <Text style={styles.emoji}>{meta.emoji}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: meta.accentBg }]}>
          <Text style={[styles.badgeText, { color: meta.accent }]}>{meta.label}</Text>
        </View>
        {onPress && (
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} style={styles.chevron} />
        )}
      </View>

      {/* Name */}
      <Text style={styles.name} numberOfLines={2}>{place.name}</Text>

      {/* Stats row: rating + reviews */}
      <View style={styles.statsRow}>
        {place.rating > 0 && (
          <View style={styles.stat}>
            <Ionicons name="star" size={13} color="#F59E0B" />
            <Text style={styles.statText}>{place.rating.toFixed(1)}</Text>
          </View>
        )}
        <View style={styles.stat}>
          <Ionicons name="location-outline" size={13} color={colors.textMuted} />
          <Text style={styles.statText}>{place.city}</Text>
        </View>
        {place.review_count > 0 && (
          <View style={styles.stat}>
            <Ionicons name="chatbubble-outline" size={12} color={colors.textMuted} />
            <Text style={styles.statText}>{place.review_count} reseñas</Text>
          </View>
        )}
      </View>

      {/* Optional details */}
      {place.description ? (
        <Text style={styles.description} numberOfLines={2}>{place.description}</Text>
      ) : null}

      {/* Bottom row: price + phone */}
      {(place.price_range || place.phone) ? (
        <View style={styles.bottomRow}>
          {place.price_range ? (
            <View style={styles.stat}>
              <Ionicons name="pricetag-outline" size={12} color={colors.textMuted} />
              <Text style={styles.statText}>{place.price_range}</Text>
            </View>
          ) : null}
          {place.phone ? (
            <View style={styles.stat}>
              <Ionicons name="call-outline" size={12} color={colors.textMuted} />
              <Text style={styles.statText}>{place.phone}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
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

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  } as ViewStyle,

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,

  emoji: {
    fontSize: 20,
  } as TextStyle,

  badge: {
    flex: 1,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing[2],
    paddingVertical: 3,
    borderRadius: radius.full,
  } as ViewStyle,

  badgeText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  } as TextStyle,

  chevron: {
    marginLeft: 'auto',
  } as TextStyle,

  name: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    letterSpacing: -0.4,
    lineHeight: typography.size.md * 1.3,
  } as TextStyle,

  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
    alignItems: 'center',
  } as ViewStyle,

  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  } as ViewStyle,

  statText: {
    fontSize: typography.size.sm,
    color: colors.textSecondary,
    fontWeight: typography.weight.medium,
  } as TextStyle,

  description: {
    fontSize: typography.size.sm,
    color: colors.textSecondary,
    lineHeight: typography.size.sm * 1.5,
  } as TextStyle,

  bottomRow: {
    flexDirection: 'row',
    gap: spacing[4],
    paddingTop: spacing[1],
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing[1],
  } as ViewStyle,
});
