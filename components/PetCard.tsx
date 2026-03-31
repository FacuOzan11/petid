import React from 'react';
import { Pressable, View, Text, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, typography, shadow } from '../theme';
import type { Pet } from '../types';
import { PetAvatar } from './PetAvatar';
import { StatusBadge } from './StatusBadge';

interface PetCardProps {
  pet: Pet;
  onPress?: () => void;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SPECIES_LABEL: Record<Pet['species'], string> = {
  dog: 'Perro',
  cat: 'Gato',
  other: 'Otro',
};

export function PetCard({ pet, onPress, style }: PetCardProps) {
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

  const speciesLabel = SPECIES_LABEL[pet.species];
  const subtitle = pet.breed
    ? `${speciesLabel} · ${pet.breed}`
    : speciesLabel;

  return (
    <AnimatedPressable
      style={[styles.card, style, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${pet.name}, ${subtitle}, estado: ${pet.status === 'safe' ? 'seguro' : 'perdido'}`}
    >
      <PetAvatar
        uri={pet.photo_url}
        name={pet.name}
        species={pet.species}
        size="lg"
      />

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {pet.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
        <View style={styles.badgeRow}>
          <StatusBadge status={pet.status} />
        </View>
      </View>

      {onPress && (
        <View style={styles.arrow}>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textMuted}
          />
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing[4],
    gap: spacing[4],
    ...shadow.sm,
  } as ViewStyle,

  info: {
    flex: 1,
    gap: spacing[1],
  } as ViewStyle,

  name: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    lineHeight: typography.size.lg * typography.lineHeight.tight,
  } as TextStyle,

  subtitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.regular,
    color: colors.textSecondary,
  } as TextStyle,

  badgeRow: {
    marginTop: spacing[1],
  } as ViewStyle,

  arrow: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: spacing[1],
  } as ViewStyle,
});
