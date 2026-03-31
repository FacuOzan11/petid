import React, { useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { usePets } from '../../hooks/usePets';
import { useReminders } from '../../hooks/useReminders';
import { PetCard } from '../../components/PetCard';
import { ReminderItem } from '../../components/ReminderItem';
import { EmptyState } from '../../components/EmptyState';
import { SectionHeader } from '../../components/SectionHeader';
import { Banner } from '../../components/Banner';
import { colors, spacing, typography, radius, shadow } from '../../theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, userProfile } = useAuth();
  const { pets, loading: petsLoading, refresh: refreshPets } = usePets(user?.id);
  const {
    reminders,
    loading: remindersLoading,
    refresh: refreshReminders,
    toggleReminder,
    deleteReminder,
  } = useReminders(user?.id);

  useFocusEffect(
    useCallback(() => {
      refreshPets();
      refreshReminders();
    }, [refreshPets, refreshReminders])
  );

  const firstName = userProfile?.full_name?.split(' ')[0] ?? 'amigo';
  const pendingCount = reminders.filter((r) => !r.completed).length;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing[8] }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ─────────────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.duration(300)} style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hola, {firstName} 👋</Text>
            <Text style={styles.subGreeting}>¿Cómo están tus mascotas hoy?</Text>
          </View>
          <Pressable style={styles.notifBtn} hitSlop={8}>
            <Ionicons name="notifications-outline" size={24} color={colors.brown} />
          </Pressable>
        </Animated.View>

        {/* ── Mis mascotas ────────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.delay(60).duration(300)}>
          <SectionHeader
            title="Mis mascotas"
            action={{ label: '+ Agregar', onPress: () => router.push('/pet/create' as any) }}
          />
          {petsLoading ? (
            <View style={styles.skeleton} />
          ) : pets.length === 0 ? (
            <EmptyState
              icon="🐾"
              title="Sin mascotas aún"
              subtitle="Agregá tu primera mascota para comenzar"
              action={{ label: 'Agregar mascota', onPress: () => router.push('/pet/create' as any) }}
            />
          ) : (
            <View style={styles.petsGrid}>
              {pets.map((pet) => (
                <PetCard
                  key={pet.id}
                  pet={pet}
                  onPress={() => router.push(`/pet/${pet.id}` as any)}
                />
              ))}
            </View>
          )}
        </Animated.View>

        {/* ── Recordatorios ───────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.delay(120).duration(300)}>
          <SectionHeader
            title="Recordatorios"
            action={
              pendingCount > 0
                ? { label: `${pendingCount} pendiente${pendingCount !== 1 ? 's' : ''}`, onPress: () => {} }
                : undefined
            }
          />
          {remindersLoading ? (
            <View style={styles.skeleton} />
          ) : reminders.length === 0 ? (
            <View style={styles.emptyReminders}>
              <Text style={styles.emptyRemindersText}>Sin recordatorios próximos 🎉</Text>
            </View>
          ) : (
            <View style={styles.remindersCard}>
              {reminders.slice(0, 6).map((reminder, i) => (
                <React.Fragment key={reminder.id}>
                  <ReminderItem
                    reminder={reminder}
                    onToggle={() => toggleReminder(reminder.id, !reminder.completed)}
                    onDelete={() =>
                      Alert.alert(
                        'Eliminar recordatorio',
                        '¿Querés eliminar este recordatorio?',
                        [
                          { text: 'Cancelar', style: 'cancel' },
                          { text: 'Eliminar', style: 'destructive', onPress: () => deleteReminder(reminder.id) },
                        ]
                      )
                    }
                  />
                  {i < Math.min(reminders.length, 6) - 1 && <View style={styles.divider} />}
                </React.Fragment>
              ))}
            </View>
          )}
        </Animated.View>

        {/* ── Carnet rápido ───────────────────────────────────────── */}
        {pets.length > 0 && (
          <Animated.View entering={FadeInDown.delay(180).duration(300)}>
            <SectionHeader
              title="Carnet de vacunación"
              action={{ label: 'Ver todo', onPress: () => router.push('/(tabs)/carnet' as any) }}
            />
            <Pressable
              style={styles.carnetCard}
              onPress={() => router.push('/(tabs)/carnet' as any)}
            >
              <Text style={styles.carnetIcon}>💉</Text>
              <View style={{ flex: 1, gap: spacing[1] }}>
                <Text style={styles.carnetTitle}>Historial de vacunas</Text>
                <Text style={styles.carnetSub}>
                  Registrá y controlá las vacunas de {pets[0].name}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.brownLight} />
            </Pressable>
          </Animated.View>
        )}

        {/* ── Promo ───────────────────────────────────────────────── */}
        <Animated.View entering={FadeInDown.delay(240).duration(300)}>
          <Banner
            type="vet"
            headline="Encontrá un veterinario cerca"
            body="Clínicas con turnos disponibles hoy."
            ctaLabel="Explorar"
            onCtaPress={() => router.push('/(tabs)/locales' as any)}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing[5], paddingTop: spacing[4], gap: spacing[6] },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: {
    fontSize: typography.size['2xl'],
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    letterSpacing: -0.8,
  },
  subGreeting: { fontSize: typography.size.sm, color: colors.textSecondary, marginTop: spacing[1] },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.bgAlt,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },

  skeleton: { height: 80, borderRadius: radius.xl, backgroundColor: colors.bgAlt },
  petsGrid: { gap: spacing[3] },

  emptyReminders: {
    backgroundColor: colors.bgAlt,
    borderRadius: radius.xl,
    padding: spacing[5],
    alignItems: 'center',
  },
  emptyRemindersText: { fontSize: typography.size.sm, color: colors.textSecondary },

  remindersCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    paddingHorizontal: spacing[4],
    ...shadow.sm,
  },
  divider: { height: 1, backgroundColor: colors.border },

  carnetCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.sm,
  },
  carnetIcon: { fontSize: 32 },
  carnetTitle: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.semibold,
    color: colors.textPrimary,
  },
  carnetSub: { fontSize: typography.size.sm, color: colors.textSecondary },
});
