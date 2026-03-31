import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, Alert,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PillButton } from '../../components/PillButton';
import { InputField } from '../../components/InputField';
import { useVaccines } from '../../hooks/useVaccines';
import { triggerSuccess, triggerWarning, triggerSelection } from '../../utils/haptics';
import { colors, spacing, typography, radius } from '../../theme';
import type { Species, VaccineCatalog } from '../../types';

export default function AddVaccineScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ petId: string; petName: string; species: Species }>();
  const { catalog, addVaccine, fetchCatalog } = useVaccines(params.petId);

  const [selectedCatalog, setSelectedCatalog] = useState<VaccineCatalog | null>(null);
  const [customName, setCustomName] = useState('');
  const [date, setDate] = useState('');
  const [city, setCity] = useState('');
  const [vet, setVet] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; date?: string }>({});

  useEffect(() => {
    if (params.species) fetchCatalog(params.species);
  }, [params.species]);

  // Auto-compute next due date from catalog interval
  const computedNextDue = (() => {
    const interval = selectedCatalog?.recommended_interval_months;
    if (!interval || !date) return '';
    const appDate = new Date(date);
    if (isNaN(appDate.getTime())) return '';
    appDate.setMonth(appDate.getMonth() + interval);
    return appDate.toISOString().split('T')[0];
  })();

  const validate = () => {
    const e: typeof errors = {};
    if (!selectedCatalog && !customName.trim()) e.name = 'Seleccioná o escribí el nombre de la vacuna';
    if (!date.trim()) e.date = 'La fecha de aplicación es requerida';
    else {
      const d = new Date(date);
      if (isNaN(d.getTime())) e.date = 'Formato de fecha inválido (AAAA-MM-DD)';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate() || !params.petId) {
      triggerWarning();
      return;
    }

    setLoading(true);
    try {
      const vaccineName = selectedCatalog?.vaccine_name ?? customName.trim();
      const saved = await addVaccine({
        pet_id: params.petId,
        vaccine_id: selectedCatalog?.id ?? null,
        vaccine_name: vaccineName,
        application_date: date,
        city: city.trim() || null,
        veterinarian: vet.trim() || null,
        next_due_date: computedNextDue || null,
        notes: notes.trim() || null,
      });

      if (!saved) throw new Error('No se pudo guardar la vacuna');

      triggerSuccess();
      router.back();
    } catch (e: any) {
      triggerWarning();
      Alert.alert('Error', e.message ?? 'No se pudo guardar. Intentá de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <Text style={styles.cancelBtn}>Cancelar</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Registrar vacuna</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing[6] }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {params.petName && (
            <Animated.View entering={FadeInDown.duration(300)} style={styles.petBadge}>
              <Text style={styles.petBadgeText}>Mascota: {params.petName}</Text>
            </Animated.View>
          )}

          {/* Catalog selector */}
          {catalog.length > 0 && (
            <Animated.View entering={FadeInDown.delay(60).duration(300)} style={styles.field}>
              <Text style={styles.fieldLabel}>Seleccioná una vacuna</Text>
              <View style={styles.catalogGrid}>
                {catalog.map((v) => (
                  <Pressable
                    key={v.id}
                    style={[
                      styles.catalogChip,
                      selectedCatalog?.id === v.id && styles.catalogChipActive,
                    ]}
                    onPress={() => {
                      triggerSelection();
                      setSelectedCatalog(v);
                      setCustomName('');
                      setErrors({});
                    }}
                  >
                    <Text
                      style={[
                        styles.catalogLabel,
                        selectedCatalog?.id === v.id && styles.catalogLabelActive,
                      ]}
                    >
                      {v.vaccine_name}
                    </Text>
                    {v.recommended_interval_months && (
                      <Text style={styles.catalogInterval}>
                        Cada {v.recommended_interval_months} mes{v.recommended_interval_months !== 1 ? 'es' : ''}
                      </Text>
                    )}
                  </Pressable>
                ))}
              </View>
            </Animated.View>
          )}

          {/* Custom name fallback */}
          <Animated.View entering={FadeInDown.delay(120).duration(300)}>
            <InputField
              label={catalog.length > 0 ? 'O escribí el nombre (vacuna personalizada)' : 'Nombre de la vacuna *'}
              value={selectedCatalog ? selectedCatalog.vaccine_name : customName}
              onChangeText={(v) => { setSelectedCatalog(null); setCustomName(v); setErrors({}); }}
              placeholder="Ej: Polivalente"
              error={errors.name}
              editable={!selectedCatalog}
            />
          </Animated.View>

          {/* Date */}
          <Animated.View entering={FadeInDown.delay(160).duration(300)}>
            <InputField
              label="Fecha de aplicación *"
              value={date}
              onChangeText={(v) => { setDate(v); setErrors((e) => ({ ...e, date: undefined })); }}
              placeholder="AAAA-MM-DD"
              keyboardType="numeric"
              error={errors.date}
            />
          </Animated.View>

          {/* Next due */}
          {computedNextDue ? (
            <Animated.View entering={FadeInDown.delay(200).duration(300)} style={styles.nextDueCard}>
              <Text style={styles.nextDueIcon}>📅</Text>
              <View>
                <Text style={styles.nextDueLabel}>Próxima dosis sugerida</Text>
                <Text style={styles.nextDueDate}>{computedNextDue}</Text>
              </View>
            </Animated.View>
          ) : null}

          {/* City */}
          <Animated.View entering={FadeInDown.delay(220).duration(300)}>
            <InputField
              label="Ciudad"
              value={city}
              onChangeText={setCity}
              placeholder="Ej: Buenos Aires"
              autoCapitalize="words"
              hint="Opcional"
            />
          </Animated.View>

          {/* Vet */}
          <Animated.View entering={FadeInDown.delay(260).duration(300)}>
            <InputField
              label="Veterinario / Clínica"
              value={vet}
              onChangeText={setVet}
              placeholder="Ej: Dr. García"
              autoCapitalize="words"
              hint="Opcional"
            />
          </Animated.View>

          {/* Notes */}
          <Animated.View entering={FadeInDown.delay(300).duration(300)}>
            <InputField
              label="Notas"
              value={notes}
              onChangeText={setNotes}
              placeholder="Observaciones adicionales…"
              hint="Opcional"
            />
          </Animated.View>

          <PillButton
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            onPress={handleSave}
            hapticType="success"
          >
            Guardar vacuna
          </PillButton>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.bgAlt,
  },
  headerTitle: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.semibold,
    color: colors.textPrimary,
  },
  cancelBtn: {
    fontSize: typography.size.base,
    color: colors.brown,
    fontWeight: typography.weight.medium,
    width: 60,
  },

  content: { padding: spacing[5], gap: spacing[5] },

  petBadge: {
    backgroundColor: colors.beige,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  petBadgeText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.brown,
  },

  field: { gap: spacing[3] },
  fieldLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  catalogGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  catalogChip: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: spacing[1],
  },
  catalogChipActive: { borderColor: colors.green, backgroundColor: colors.safeBg },
  catalogLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
    color: colors.textSecondary,
  },
  catalogLabelActive: { color: colors.green, fontWeight: typography.weight.semibold },
  catalogInterval: { fontSize: typography.size.xs, color: colors.textMuted },

  nextDueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    backgroundColor: colors.safeBg,
    borderRadius: radius.lg,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: colors.green + '33',
  },
  nextDueIcon: { fontSize: 24 },
  nextDueLabel: { fontSize: typography.size.xs, color: colors.green, fontWeight: typography.weight.semibold },
  nextDueDate: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.green },
});
