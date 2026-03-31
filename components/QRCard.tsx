import React from 'react';
import { View, Text, Pressable, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { colors, spacing, radius, typography, shadow } from '../theme';
import type { Pet } from '../types';
import { PetAvatar } from './PetAvatar';
import { StatusBadge } from './StatusBadge';

interface QRCardProps {
  pet: Pet;
  onShare?: () => void;
}

const SPECIES_LABEL: Record<Pet['species'], string> = {
  dog: 'Perro',
  cat: 'Gato',
  other: 'Otro',
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function QRCard({ pet, onShare }: QRCardProps) {
  const deepLink = `petid://pet/${pet.id}`;

  const shareScale = useSharedValue(1);

  const shareAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: shareScale.value }],
  }));

  const handleSharePressIn = () => {
    shareScale.value = withSpring(0.96, { damping: 14, stiffness: 300 });
  };

  const handleSharePressOut = () => {
    shareScale.value = withSpring(1, { damping: 12, stiffness: 200 });
  };

  const speciesLabel = SPECIES_LABEL[pet.species];
  const subtitle = pet.breed
    ? `${speciesLabel} · ${pet.breed}`
    : speciesLabel;

  return (
    <View style={styles.card}>
      {/* Pet info row */}
      <View style={styles.petRow}>
        <PetAvatar
          uri={pet.photo_url}
          name={pet.name}
          species={pet.species}
          size="sm"
        />
        <View style={styles.petInfo}>
          <Text style={styles.petName} numberOfLines={1}>
            {pet.name}
          </Text>
          <Text style={styles.petSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        {pet.status === 'missing' && (
          <StatusBadge status={pet.status} />
        )}
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* QR Code */}
      <View style={styles.qrContainer}>
        <View style={styles.qrWrapper}>
          <QRCode
            value={deepLink}
            size={160}
            color={colors.brown}
            backgroundColor={colors.surface}
          />
        </View>

        {/* Deep link text */}
        <Text style={styles.deepLinkText} numberOfLines={1} selectable>
          {deepLink}
        </Text>

        <Text style={styles.hintText}>
          Escaneá este código para ver el perfil de {pet.name}
        </Text>
      </View>

      {/* Share button */}
      {onShare && (
        <>
          <View style={styles.divider} />
          <AnimatedPressable
            style={[styles.shareButton, shareAnimStyle]}
            onPress={onShare}
            onPressIn={handleSharePressIn}
            onPressOut={handleSharePressOut}
            accessibilityRole="button"
            accessibilityLabel={`Compartir QR de ${pet.name}`}
          >
            <Ionicons name="share-outline" size={18} color={colors.brown} />
            <Text style={styles.shareButtonText}>Compartir QR</Text>
          </AnimatedPressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing[4],
    ...shadow.md,
  } as ViewStyle,

  petRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  } as ViewStyle,

  petInfo: {
    flex: 1,
    gap: 2,
  } as ViewStyle,

  petName: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
  } as TextStyle,

  petSubtitle: {
    fontSize: typography.size.sm,
    color: colors.textSecondary,
    fontWeight: typography.weight.regular,
  } as TextStyle,

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing[4],
  } as ViewStyle,

  qrContainer: {
    alignItems: 'center',
    gap: spacing[3],
  } as ViewStyle,

  qrWrapper: {
    padding: spacing[4],
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.sm,
  } as ViewStyle,

  deepLinkText: {
    fontSize: typography.size.xs,
    color: colors.textMuted,
    fontWeight: typography.weight.medium,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.2,
    backgroundColor: colors.bgAlt,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: radius.sm,
    overflow: 'hidden',
  } as TextStyle,

  hintText: {
    fontSize: typography.size.xs,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: typography.size.xs * typography.lineHeight.relaxed,
    paddingHorizontal: spacing[4],
  } as TextStyle,

  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    paddingVertical: spacing[3],
    borderRadius: radius.md,
    backgroundColor: colors.bgAlt,
  } as ViewStyle,

  shareButtonText: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.semibold,
    color: colors.brown,
  } as TextStyle,
});
