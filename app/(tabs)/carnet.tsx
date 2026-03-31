import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { usePets } from '../../hooks/usePets';
import { useVaccines } from '../../hooks/useVaccines';
import { VaccineCard } from '../../components/VaccineCard';
import { PetAvatar } from '../../components/PetAvatar';
import { EmptyState } from '../../components/EmptyState';
import { PillButton } from '../../components/PillButton';
import { SectionHeader } from '../../components/SectionHeader';
import { colors, spacing, typography, radius, shadow } from '../../theme';
import type { Pet } from '../../types';

export default function CarnetScreen() {
  const insets = useSafeAreaInsets();
  const { pets, loading: petsLoading } = usePets();
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (pets.length > 0 && !selectedPet) {
        setSelectedPet(pets[0]);
      }
    }, [pets])
  );

  const activePet = selectedPet ?? pets[0] ?? null;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Carnet de vacunación</Text>
        <Text style={styles.subtitle}>Historial de vacunas de tus mascotas</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing[8] }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Pet selector */}
        {!petsLoading && pets.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.petSelector}
          >
            {pets.map((pet) => (
              <Pressable
                key={pet.id}
                style={[
                  styles.petChip,
                  activePet?.id === pet.id && styles.petChipActive,
                ]}
                onPress={() => setSelectedPet(pet)}
              >
                <PetAvatar uri={pet.photo_url} species={pet.species} size="sm" />
                <Text
                  style={[
                    styles.petChipLabel,
                    activePet?.id === pet.id && styles.petChipLabelActive,
                  ]}
                >
                  {pet.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Vaccine list for selected pet */}
        {petsLoading ? (
          <View style={styles.skeleton} />
        ) : pets.length === 0 ? (
          <EmptyState
            icon="💉"
            title="Sin mascotas aún"
            subtitle="Agregá una mascota para llevar su carnet de vacunación"
            action={{ label: 'Agregar mascota', onPress: () => router.push('/pet/create' as any) }}
          />
        ) : activePet ? (
          <VaccineList pet={activePet} />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Vaccine list per pet ──────────────────────────────────────────────────────
function VaccineList({ pet }: { pet: Pet }) {
  const insets = useSafeAreaInsets();
  const { vaccines, loading, refresh, deleteVaccine } = useVaccines(pet.id);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [pet.id])
  );

  const handleDelete = (vaccineId: string, name: string) => {
    Alert.alert(
      'Eliminar vacuna',
      `¿Eliminar el registro de "${name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => deleteVaccine(vaccineId) },
      ]
    );
  };

  return (
    <Animated.View entering={FadeInDown.duration(300)} style={{ gap: spacing[4] }}>
      <SectionHeader
        title={`Vacunas de ${pet.name}`}
        action={{
          label: '+ Registrar',
          onPress: () => router.push({ pathname: '/vaccines/add', params: { petId: pet.id, petName: pet.name, species: pet.species } } as any),
        }}
      />

      {loading ? (
        <View style={styles.skeleton} />
      ) : vaccines.length === 0 ? (
        <EmptyState
          icon="💉"
          title="Sin vacunas registradas"
          subtitle={`Registrá la primera vacuna de ${pet.name}`}
          action={{
            label: 'Registrar vacuna',
            onPress: () => router.push({ pathname: '/vaccines/add', params: { petId: pet.id, petName: pet.name, species: pet.species } } as any),
          }}
        />
      ) : (
        <View style={{ gap: spacing[3] }}>
          {vaccines.map((v) => (
            <VaccineCard
              key={v.id}
              vaccine={v}
              onDelete={() => handleDelete(v.id, v.vaccine_name)}
            />
          ))}
        </View>
      )}

      {vaccines.length > 0 && (
        <PillButton
          variant="secondary"
          size="md"
          fullWidth
          onPress={() => router.push({ pathname: '/vaccines/add', params: { petId: pet.id, petName: pet.name, species: pet.species } } as any)}
        >
          + Registrar otra vacuna
        </PillButton>
      )}
    </Animated.View>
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
  subtitle: { fontSize: typography.size.sm, color: colors.textSecondary },
  content: { padding: spacing[5], gap: spacing[5] },

  petSelector: { gap: spacing[2], paddingBottom: spacing[1] },
  petChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  petChipActive: {
    borderColor: colors.brown,
    backgroundColor: colors.beige,
  },
  petChipLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
    color: colors.textSecondary,
  },
  petChipLabelActive: {
    color: colors.brown,
    fontWeight: typography.weight.semibold,
  },

  skeleton: { height: 120, borderRadius: radius.xl, backgroundColor: colors.bgAlt },
});
