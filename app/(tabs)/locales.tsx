import React, { useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import { usePlaces } from '../../hooks/usePlaces';
import { PlaceCard } from '../../components/PlaceCard';
import { EmptyState } from '../../components/EmptyState';
import { colors, spacing, typography, radius } from '../../theme';
import type { ServiceType } from '../../types';

const SERVICE_FILTERS: { key: ServiceType | null; label: string; emoji: string }[] = [
  { key: null,           label: 'Todos',        emoji: '🗂️' },
  { key: 'veterinaria',  label: 'Veterinarias', emoji: '🩺' },
  { key: 'paseador',     label: 'Paseadores',   emoji: '🐕' },
  { key: 'hotel_canino', label: 'Hoteles',      emoji: '🏨' },
  { key: 'pet_shop',     label: 'Pet Shops',    emoji: '🛍️' },
];

export default function LocalesScreen() {
  const insets = useSafeAreaInsets();
  const { places, cities, loading, refresh, filterByCity, filterByType, activeCity, activeType } = usePlaces();

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.headerText}>
          <Text style={s.title}>Servicios</Text>
          <Text style={s.subtitle}>Veterinarias, paseadores, hoteles y pet shops</Text>
        </View>
        <Pressable
          style={s.addBtn}
          onPress={() => router.push('/places/add')}
          accessibilityLabel="Agregar lugar"
        >
          <Ionicons name="add" size={20} color={colors.textInverse} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[s.content, { paddingBottom: insets.bottom + spacing[8] }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Type filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
          {SERVICE_FILTERS.map(({ key, label, emoji }) => (
            <Pressable
              key={label}
              style={[s.filterChip, activeType === key && s.filterChipActive]}
              onPress={() => filterByType(key)}
            >
              <Text style={s.filterIcon}>{emoji}</Text>
              <Text style={[s.filterLabel, activeType === key && s.filterLabelActive]}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* City filter */}
        {cities.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow}>
            <Pressable style={[s.cityChip, !activeCity && s.cityChipActive]} onPress={() => filterByCity(null)}>
              <Text style={[s.cityLabel, !activeCity && s.cityLabelActive]}>Todas</Text>
            </Pressable>
            {cities.map((city) => (
              <Pressable key={city} style={[s.cityChip, activeCity === city && s.cityChipActive]} onPress={() => filterByCity(city)}>
                <Text style={[s.cityLabel, activeCity === city && s.cityLabelActive]}>{city}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Results */}
        {loading ? (
          <View style={s.skeleton} />
        ) : places.length === 0 ? (
          <EmptyState
            icon="🗺️"
            title="Sin resultados"
            subtitle="No hay lugares aún. ¡Agregá el primero con el botón +"
          />
        ) : (
          places.map((place, i) => (
            <Animated.View key={place.id} entering={FadeInDown.delay(i * 50).duration(300)}>
              <PlaceCard place={place} />
            </Animated.View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    paddingHorizontal: spacing[5], paddingTop: spacing[5], paddingBottom: spacing[4],
    borderBottomWidth: 1, borderBottomColor: colors.border,
    backgroundColor: colors.bgAlt,
  },
  headerText: { gap: spacing[1] },
  title:    { fontSize: typography.size['2xl'], fontWeight: typography.weight.bold, color: colors.textPrimary, letterSpacing: -0.8 },
  subtitle: { fontSize: typography.size.sm, color: colors.textSecondary },

  addBtn: {
    width: 40, height: 40, borderRadius: radius.full,
    backgroundColor: colors.brown,
    alignItems: 'center', justifyContent: 'center',
  },

  content:   { padding: spacing[5], gap: spacing[4] },

  filterRow: { gap: spacing[2], paddingBottom: spacing[1] },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: spacing[2],
    paddingHorizontal: spacing[4], paddingVertical: spacing[2],
    borderRadius: radius.full, backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.border,
  },
  filterChipActive:  { borderColor: colors.brown, backgroundColor: colors.beige },
  filterIcon:        { fontSize: 14 },
  filterLabel:       { fontSize: typography.size.sm, fontWeight: typography.weight.medium, color: colors.textSecondary },
  filterLabelActive: { color: colors.brown, fontWeight: typography.weight.semibold },

  cityChip: {
    paddingHorizontal: spacing[4], paddingVertical: spacing[2],
    borderRadius: radius.full, backgroundColor: colors.bgAlt,
    borderWidth: 1, borderColor: colors.border,
  },
  cityChipActive:  { borderColor: colors.brownLight, backgroundColor: colors.surface },
  cityLabel:       { fontSize: typography.size.xs, color: colors.textSecondary },
  cityLabelActive: { color: colors.brown, fontWeight: typography.weight.medium },

  skeleton: { height: 200, borderRadius: radius.xl, backgroundColor: colors.bgAlt },
});
