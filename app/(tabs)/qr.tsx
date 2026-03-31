import React, { useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Share,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '../../hooks/useAuth';
import { usePets } from '../../hooks/usePets';
import { QRCard } from '../../components/QRCard';
import { EmptyState } from '../../components/EmptyState';
import { PillButton } from '../../components/PillButton';
import { colors, spacing, typography } from '../../theme';

export default function QRScreen() {
  const insets = useSafeAreaInsets();
  const { pets, loading, refresh } = usePets();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const handleShare = async (petId: string, petName: string) => {
    try {
      await Share.share({
        message: `🐾 Encontré a ${petName}. Escaneá este QR para contactar al dueño:\npetid://pet/${petId}`,
        title: `ID de ${petName}`,
      });
    } catch {
      // user cancelled
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Identidad digital</Text>
        <Text style={styles.subtitle}>
          Compartí el QR de tu mascota para que puedan contactarte si se pierde.
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing[8] }]}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.skeleton} />
        ) : pets.length === 0 ? (
          <EmptyState
            icon="📱"
            title="Sin mascotas aún"
            subtitle="Creá el perfil de tu mascota para generar su código QR único"
            action={{ label: 'Agregar mascota', onPress: () => router.push('/pet/create' as any) }}
          />
        ) : (
          pets.map((pet, i) => (
            <Animated.View
              key={pet.id}
              entering={FadeInDown.delay(i * 80).duration(350)}
            >
              <QRCard
                pet={pet}
                onShare={() => handleShare(pet.id, pet.name)}
              />
            </Animated.View>
          ))
        )}

        {pets.length > 0 && (
          <Animated.View entering={FadeInDown.delay(pets.length * 80 + 100).duration(350)}>
            <PillButton
              variant="secondary"
              size="md"
              fullWidth
              onPress={() => router.push('/pet/create' as any)}
            >
              + Agregar otra mascota
            </PillButton>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    paddingHorizontal: spacing[5],
    paddingTop: spacing[5],
    paddingBottom: spacing[4],
    gap: spacing[1],
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.bgAlt,
  },
  title: {
    fontSize: typography.size['2xl'],
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: typography.size.sm,
    color: colors.textSecondary,
    lineHeight: typography.size.sm * 1.5,
  },
  content: { padding: spacing[5], gap: spacing[4] },
  skeleton: { height: 320, borderRadius: 24, backgroundColor: colors.bgAlt },
});
