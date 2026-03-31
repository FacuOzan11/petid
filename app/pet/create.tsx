import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, Alert,
  KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '../../components/PillButton';
import { InputField } from '../../components/InputField';
import { useAuth } from '../../hooks/useAuth';
import { usePets } from '../../hooks/usePets';
import { triggerSuccess, triggerWarning, triggerSelection } from '../../utils/haptics';
import { colors, spacing, typography, radius } from '../../theme';
import type { AnimalType, PetSex } from '../../types';

// ─── Constants ────────────────────────────────────────────────────────────────

const ANIMAL_TYPES: { key: AnimalType; label: string; emoji: string }[] = [
  { key: 'dog',     label: 'Perro',   emoji: '🐶' },
  { key: 'cat',     label: 'Gato',    emoji: '🐱' },
  { key: 'bird',    label: 'Ave',     emoji: '🐦' },
  { key: 'rabbit',  label: 'Conejo',  emoji: '🐰' },
  { key: 'turtle',  label: 'Tortuga', emoji: '🐢' },
  { key: 'hamster', label: 'Hámster', emoji: '🐹' },
  { key: 'fish',    label: 'Pez',     emoji: '🐠' },
  { key: 'other',   label: 'Otro',    emoji: '🐾' },
];

const SEX_OPTIONS: { key: PetSex; label: string; icon: string }[] = [
  { key: 'male',   label: 'Macho',  icon: '♂' },
  { key: 'female', label: 'Hembra', icon: '♀' },
];

const TOTAL_STEPS = 3;

// ─── Form state ───────────────────────────────────────────────────────────────

interface FormState {
  name: string;
  animalType: AnimalType;
  breed: string;
  birthdate: string;
  estimatedAge: string;
  useBirthdate: boolean;
  sex: PetSex | null;
  weight: string;
  colorDescription: string;
  photoUris: string[];
  diseases: string;
  medication: string;
}

// ─── Step progress bar ────────────────────────────────────────────────────────

function StepBar({ current, total }: { current: number; total: number }) {
  return (
    <View style={barStyles.row}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            barStyles.segment,
            i + 1 < current
              ? barStyles.done
              : i + 1 === current
              ? barStyles.active
              : barStyles.idle,
          ]}
        />
      ))}
    </View>
  );
}

const barStyles = StyleSheet.create({
  row:    { flexDirection: 'row', gap: 6, paddingHorizontal: spacing[5] },
  segment: { flex: 1, height: 3, borderRadius: 2 },
  idle:   { backgroundColor: colors.border },
  active: { backgroundColor: colors.brown },
  done:   { backgroundColor: colors.brownLight },
});

// ─── Photo slot ───────────────────────────────────────────────────────────────

function PhotoSlot({ uri, onPick, onRemove }: { uri?: string; onPick: () => void; onRemove?: () => void }) {
  if (uri) {
    return (
      <View style={photoStyles.slot}>
        <Image source={{ uri }} style={photoStyles.img} resizeMode="cover" />
        <Pressable style={photoStyles.removeBtn} onPress={onRemove} hitSlop={8}>
          <Ionicons name="close-circle" size={22} color={colors.terra} />
        </Pressable>
      </View>
    );
  }
  return (
    <Pressable style={photoStyles.empty} onPress={onPick}>
      <Ionicons name="add" size={28} color={colors.textMuted} />
      <Text style={photoStyles.emptyLabel}>Agregar</Text>
    </Pressable>
  );
}

const photoStyles = StyleSheet.create({
  slot:  { width: '47%', aspectRatio: 1, borderRadius: radius.lg, overflow: 'hidden', position: 'relative' },
  img:   { width: '100%', height: '100%' },
  removeBtn: { position: 'absolute', top: 6, right: 6, backgroundColor: colors.surface, borderRadius: 99 },
  empty: {
    width: '47%', aspectRatio: 1, borderRadius: radius.lg,
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center', gap: 4,
    backgroundColor: colors.bgAlt,
  },
  emptyLabel: { fontSize: typography.size.xs, color: colors.textMuted, fontWeight: typography.weight.medium },
});

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function AddPetScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { createPet, error: petError } = usePets(user?.id);

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>({
    name: '', animalType: 'dog', breed: '', birthdate: '',
    estimatedAge: '', useBirthdate: true, sex: null, weight: '',
    colorDescription: '', photoUris: [], diseases: '', medication: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => { const e = { ...prev }; delete e[key]; return e; });
  }, []);

  const pickPhoto = useCallback(async () => {
    if (form.photoUris.length >= 4) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true, aspect: [1, 1], quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      triggerSelection();
      set('photoUris', [...form.photoUris, result.assets[0].uri]);
    }
  }, [form.photoUris, set]);

  const removePhoto = useCallback((idx: number) => {
    set('photoUris', form.photoUris.filter((_, i) => i !== idx));
  }, [form.photoUris, set]);

  const validateStep = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 1 && !form.name.trim()) e.name = 'El nombre es requerido';
    if (s === 2 && form.photoUris.length === 0) e.photos = 'Agregá al menos una foto';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const goNext = () => { if (!validateStep(step)) { triggerWarning(); return; } setStep((s) => s + 1); };
  const goBack = () => setStep((s) => s - 1);

  const handleSave = async () => {
    if (!validateStep(3)) { triggerWarning(); return; }
    if (!user) {
      Alert.alert('Sesión expirada', 'Cerrá sesión y volvé a ingresar para poder guardar.');
      return;
    }
    setSaving(true);
    try {
      const created = await createPet({
        user_id: user.id,
        name: form.name.trim(),
        species: form.animalType === 'dog' ? 'dog' : form.animalType === 'cat' ? 'cat' : 'other',
        animal_type: form.animalType,
        breed: form.breed.trim() || null,
        birthdate: form.useBirthdate ? (form.birthdate.trim() || null) : null,
        estimated_age: !form.useBirthdate ? (form.estimatedAge.trim() || null) : null,
        sex: form.sex,
        weight: form.weight ? parseFloat(form.weight) : null,
        color_description: form.colorDescription.trim() || null,
        diseases: form.diseases.trim() || null,
        medication: form.medication.trim() || null,
        photo_url: form.photoUris[0] ?? null,
        photo_urls: form.photoUris.length > 0 ? form.photoUris : null,
        status: 'safe',
      });
      if (!created) throw new Error(petError ?? 'No se pudo crear la mascota');
      triggerSuccess();
      router.back();
    } catch (e: any) {
      triggerWarning();
      Alert.alert('Error', e.message ?? 'No se pudo guardar. Intentá de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const STEP_TITLES = ['Identidad', 'Fotos', 'Salud'];

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <Pressable onPress={step === 1 ? () => router.back() : goBack} hitSlop={12}>
          <Ionicons name={step === 1 ? 'close' : 'arrow-back'} size={22} color={colors.textPrimary} />
        </Pressable>
        <View style={s.headerCenter}>
          <Text style={s.headerTitle}>Nueva mascota</Text>
          <Text style={s.headerStep}>{STEP_TITLES[step - 1]}</Text>
        </View>
        <View style={{ width: 22 }} />
      </View>

      {/* Progress */}
      <View style={s.progressWrap}>
        <StepBar current={step} total={TOTAL_STEPS} />
        <Text style={s.progressLabel}>Paso {step} de {TOTAL_STEPS}</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={[s.content, { paddingBottom: insets.bottom + spacing[10] }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── STEP 1 ── */}
          {step === 1 && (
            <Animated.View entering={FadeInRight.duration(260)} style={s.stepBody}>
              <SectionLabel>Tipo de animal</SectionLabel>
              <View style={s.animalGrid}>
                {ANIMAL_TYPES.map(({ key, label, emoji }) => (
                  <Pressable
                    key={key}
                    style={[s.animalChip, form.animalType === key && s.animalChipActive]}
                    onPress={() => { triggerSelection(); set('animalType', key); }}
                  >
                    <Text style={s.animalEmoji}>{emoji}</Text>
                    <Text style={[s.animalLabel, form.animalType === key && s.animalLabelActive]}>{label}</Text>
                  </Pressable>
                ))}
              </View>

              <InputField label="Nombre *" value={form.name} onChangeText={(v) => set('name', v)}
                placeholder="Ej: Luna" autoCapitalize="words" error={errors.name} />

              <InputField label="Raza" value={form.breed} onChangeText={(v) => set('breed', v)}
                placeholder="Ej: Labrador" autoCapitalize="words" hint="Opcional" />

              <SectionLabel>Fecha de nacimiento</SectionLabel>
              <View style={s.toggleRow}>
                {[true, false].map((val) => (
                  <Pressable key={String(val)} style={[s.toggleChip, form.useBirthdate === val && s.toggleChipActive]}
                    onPress={() => set('useBirthdate', val)}>
                    <Text style={[s.toggleLabel, form.useBirthdate === val && s.toggleLabelActive]}>
                      {val ? 'Fecha exacta' : 'Edad aprox.'}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {form.useBirthdate
                ? <InputField label="Fecha de nacimiento" value={form.birthdate} onChangeText={(v) => set('birthdate', v)}
                    placeholder="AAAA-MM-DD" keyboardType="numeric" hint="Opcional" />
                : <InputField label="Edad aproximada" value={form.estimatedAge} onChangeText={(v) => set('estimatedAge', v)}
                    placeholder='Ej: "2 años"' hint="Opcional" />
              }

              <SectionLabel>Sexo</SectionLabel>
              <View style={s.sexRow}>
                {SEX_OPTIONS.map(({ key, label, icon }) => (
                  <Pressable key={key} style={[s.sexChip, form.sex === key && s.sexChipActive]}
                    onPress={() => { triggerSelection(); set('sex', form.sex === key ? null : key); }}>
                    <Text style={s.sexIcon}>{icon}</Text>
                    <Text style={[s.sexLabel, form.sex === key && s.sexLabelActive]}>{label}</Text>
                  </Pressable>
                ))}
              </View>

              <InputField label="Peso (kg)" value={form.weight} onChangeText={(v) => set('weight', v)}
                placeholder="Ej: 12.5" keyboardType="decimal-pad" hint="Opcional" />

              <InputField label="Color / descripción física" value={form.colorDescription}
                onChangeText={(v) => set('colorDescription', v)}
                placeholder="Ej: Dorado con manchas blancas" hint="Opcional" />
            </Animated.View>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <Animated.View entering={FadeInRight.duration(260)} style={s.stepBody}>
              <SectionLabel>Fotos ({form.photoUris.length}/4)</SectionLabel>
              <Text style={s.subLabel}>Podés agregar hasta 4 fotos de tu mascota</Text>
              {errors.photos ? <Text style={s.errorText}>{errors.photos}</Text> : null}

              <View style={s.photoGrid}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <PhotoSlot key={i} uri={form.photoUris[i]} onPick={pickPhoto} onRemove={() => removePhoto(i)} />
                ))}
              </View>
            </Animated.View>
          )}

          {/* ── STEP 3 ── */}
          {step === 3 && (
            <Animated.View entering={FadeInRight.duration(260)} style={s.stepBody}>
              <SectionLabel>Estado de salud</SectionLabel>
              <Text style={s.subLabel}>Esta información es privada y te ayuda a recordar el historial médico</Text>

              <InputField label="Enfermedades o condiciones" value={form.diseases}
                onChangeText={(v) => set('diseases', v)}
                placeholder="Ej: Displasia de cadera, alergia al pollo"
                hint="Opcional" multiline />

              <InputField label="Medicación actual" value={form.medication}
                onChangeText={(v) => set('medication', v)}
                placeholder="Ej: Rimadyl 25mg, una vez al día"
                hint="Opcional" multiline />
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom CTA */}
      <View style={[s.bottomBar, { paddingBottom: insets.bottom + spacing[3] }]}>
        {step < TOTAL_STEPS
          ? <PillButton variant="primary" size="lg" fullWidth onPress={goNext}>Continuar</PillButton>
          : <PillButton variant="primary" size="lg" fullWidth loading={saving} onPress={handleSave} hapticType="success">
              Guardar mascota
            </PillButton>
        }
      </View>
    </SafeAreaView>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <Text style={s.sectionLabel}>{children}</Text>;
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing[5], paddingVertical: spacing[4],
    borderBottomWidth: 1, borderBottomColor: colors.border,
    backgroundColor: colors.bgAlt,
  },
  headerCenter: { flex: 1, alignItems: 'center', gap: 2 },
  headerTitle: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.textPrimary, letterSpacing: -0.3 },
  headerStep:  { fontSize: typography.size.xs,   color: colors.textMuted,   fontWeight: typography.weight.medium },

  progressWrap: { paddingTop: spacing[4], paddingBottom: spacing[2], gap: spacing[2] },
  progressLabel: { fontSize: typography.size.xs, color: colors.textMuted, textAlign: 'center', fontWeight: typography.weight.medium },

  content:  { padding: spacing[5], gap: spacing[5] },
  stepBody: { gap: spacing[4] },

  sectionLabel: {
    fontSize: typography.size.sm, fontWeight: typography.weight.semibold,
    color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6,
  },
  subLabel: { fontSize: typography.size.sm, color: colors.textMuted, marginTop: -spacing[2], lineHeight: typography.size.sm * 1.5 },

  // Animal grid
  animalGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  animalChip: {
    width: '22%', alignItems: 'center', paddingVertical: spacing[3],
    borderRadius: radius.lg, backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.border, gap: spacing[1],
  },
  animalChipActive: { borderColor: colors.brown, backgroundColor: colors.beige },
  animalEmoji:      { fontSize: 22 },
  animalLabel:      { fontSize: 10, fontWeight: typography.weight.medium, color: colors.textSecondary, textAlign: 'center' },
  animalLabelActive:{ color: colors.brown, fontWeight: typography.weight.semibold },

  // Toggle
  toggleRow: { flexDirection: 'row', gap: spacing[2] },
  toggleChip: {
    flex: 1, alignItems: 'center', paddingVertical: spacing[3],
    borderRadius: radius.lg, backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.border,
  },
  toggleChipActive:  { borderColor: colors.brown, backgroundColor: colors.beige },
  toggleLabel:       { fontSize: typography.size.sm, fontWeight: typography.weight.medium, color: colors.textSecondary },
  toggleLabelActive: { color: colors.brown, fontWeight: typography.weight.semibold },

  // Sex
  sexRow: { flexDirection: 'row', gap: spacing[3] },
  sexChip: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing[2], paddingVertical: spacing[3],
    borderRadius: radius.lg, backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.border,
  },
  sexChipActive:  { borderColor: colors.brown, backgroundColor: colors.beige },
  sexIcon:        { fontSize: 18 },
  sexLabel:       { fontSize: typography.size.sm, fontWeight: typography.weight.medium, color: colors.textSecondary },
  sexLabelActive: { color: colors.brown, fontWeight: typography.weight.semibold },

  // Photos
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] },
  errorText: {
    fontSize: typography.size.sm, color: colors.terra,
    backgroundColor: `${colors.terra}12`,
    paddingVertical: spacing[2], paddingHorizontal: spacing[3],
    borderRadius: radius.md, overflow: 'hidden',
  },

  // Bottom bar
  bottomBar: {
    paddingHorizontal: spacing[5], paddingTop: spacing[4],
    backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border,
  },
});
