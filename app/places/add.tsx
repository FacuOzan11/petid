import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet, Alert,
  KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '../../components/PillButton';
import { InputField } from '../../components/InputField';
import { useAuth } from '../../hooks/useAuth';
import { usePlaces } from '../../hooks/usePlaces';
import { triggerSuccess, triggerWarning, triggerSelection } from '../../utils/haptics';
import { colors, spacing, typography, radius } from '../../theme';
import type { ServiceType } from '../../types';

// ─── Service types ────────────────────────────────────────────────────────────

const SERVICE_TYPES: { key: ServiceType; label: string; emoji: string }[] = [
  { key: 'veterinaria',  label: 'Veterinaria',  emoji: '🩺' },
  { key: 'paseador',     label: 'Paseador',     emoji: '🐕' },
  { key: 'hotel_canino', label: 'Hotel Canino', emoji: '🏨' },
  { key: 'pet_shop',     label: 'Pet Shop',     emoji: '🛍️' },
];

// ─── Photo slot ───────────────────────────────────────────────────────────────

function PhotoSlot({ uri, onPick, onRemove }: { uri?: string; onPick: () => void; onRemove?: () => void }) {
  if (uri) {
    return (
      <View style={photoSt.slot}>
        <Image source={{ uri }} style={photoSt.img} resizeMode="cover" />
        <Pressable style={photoSt.removeBtn} onPress={onRemove} hitSlop={8}>
          <Ionicons name="close-circle" size={22} color={colors.terra} />
        </Pressable>
      </View>
    );
  }
  return (
    <Pressable style={photoSt.empty} onPress={onPick}>
      <Ionicons name="add" size={28} color={colors.textMuted} />
      <Text style={photoSt.emptyLabel}>Agregar</Text>
    </Pressable>
  );
}

const photoSt = StyleSheet.create({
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

export default function AddPlaceScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { addPlace, error: placeError } = usePlaces();

  const [serviceType, setServiceType] = useState<ServiceType>('veterinaria');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [instagram, setInstagram] = useState('');
  const [description, setDescription] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pickPhoto = async () => {
    if (photoUris.length >= 4) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true, aspect: [4, 3], quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      triggerSelection();
      setPhotoUris((prev) => [...prev, result.assets[0].uri]);
    }
  };

  const removePhoto = (idx: number) => setPhotoUris((prev) => prev.filter((_, i) => i !== idx));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'El nombre es requerido';
    if (!city.trim()) e.city = 'La ciudad es requerida';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) { triggerWarning(); return; }
    setSaving(true);
    try {
      const place = await addPlace(
        {
          user_id: user?.id ?? null,
          service_type: serviceType,
          name: name.trim(),
          city: city.trim(),
          address: address.trim() || null,
          phone: phone.trim() || null,
          instagram: instagram.trim() || null,
          description: description.trim() || null,
          price_range: priceRange.trim() || null,
        },
        photoUris,
      );
      if (!place) throw new Error(placeError ?? 'No se pudo guardar el lugar');
      triggerSuccess();
      router.back();
    } catch (e: any) {
      triggerWarning();
      Alert.alert('Error', e.message ?? 'No se pudo guardar. Intentá de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="close" size={22} color={colors.textPrimary} />
        </Pressable>
        <Text style={s.headerTitle}>Agregar lugar</Text>
        <View style={{ width: 22 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={[s.content, { paddingBottom: insets.bottom + spacing[10] }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Service type */}
          <SectionLabel>Tipo de servicio</SectionLabel>
          <View style={s.typeGrid}>
            {SERVICE_TYPES.map(({ key, label, emoji }) => (
              <Pressable
                key={key}
                style={[s.typeChip, serviceType === key && s.typeChipActive]}
                onPress={() => { triggerSelection(); setServiceType(key); }}
              >
                <Text style={s.typeEmoji}>{emoji}</Text>
                <Text style={[s.typeLabel, serviceType === key && s.typeLabelActive]}>{label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Basic info */}
          <SectionLabel>Información básica</SectionLabel>
          <InputField label="Nombre del lugar *" value={name} onChangeText={setName}
            placeholder="Ej: VetCare Palermo" error={errors.name} />

          <InputField label="Ciudad *" value={city} onChangeText={setCity}
            placeholder="Ej: Buenos Aires" autoCapitalize="words" error={errors.city} />

          <InputField label="Dirección" value={address} onChangeText={setAddress}
            placeholder="Ej: Av. Santa Fe 3400" hint="Opcional" />

          <InputField label="Teléfono" value={phone} onChangeText={setPhone}
            placeholder="+54 11 4444-5555" keyboardType="phone-pad" hint="Opcional" />

          <InputField label="Instagram o web" value={instagram} onChangeText={setInstagram}
            placeholder="@vetcare_palermo o URL" autoCapitalize="none" hint="Opcional" />

          <InputField label="Descripción" value={description} onChangeText={setDescription}
            placeholder="Contá brevemente sobre el servicio…" multiline hint="Opcional" />

          <InputField label="Rango de precios" value={priceRange} onChangeText={setPriceRange}
            placeholder="Ej: $500–$2000 consulta" hint="Opcional" />

          {/* Photos */}
          <SectionLabel>Fotos ({photoUris.length}/4)</SectionLabel>
          <Text style={s.subLabel}>Agregá fotos del lugar para que otros puedan conocerlo</Text>
          <View style={s.photoGrid}>
            {Array.from({ length: 4 }).map((_, i) => (
              <PhotoSlot key={i} uri={photoUris[i]} onPick={pickPhoto} onRemove={() => removePhoto(i)} />
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom CTA */}
      <View style={[s.bottomBar, { paddingBottom: insets.bottom + spacing[3] }]}>
        <PillButton variant="primary" size="lg" fullWidth loading={saving} onPress={handleSave} hapticType="success">
          Publicar lugar
        </PillButton>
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
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing[5], paddingVertical: spacing[4],
    borderBottomWidth: 1, borderBottomColor: colors.border,
    backgroundColor: colors.bgAlt,
  },
  headerTitle: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.textPrimary, letterSpacing: -0.3 },

  content: { padding: spacing[5], gap: spacing[4] },

  sectionLabel: {
    fontSize: typography.size.sm, fontWeight: typography.weight.semibold,
    color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.6,
  },
  subLabel: { fontSize: typography.size.sm, color: colors.textMuted, marginTop: -spacing[2] },

  // Type selector
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  typeChip: {
    width: '47%', alignItems: 'center', paddingVertical: spacing[3],
    borderRadius: radius.lg, backgroundColor: colors.surface,
    borderWidth: 1.5, borderColor: colors.border, gap: spacing[1],
  },
  typeChipActive:  { borderColor: colors.brown, backgroundColor: colors.beige },
  typeEmoji:       { fontSize: 24 },
  typeLabel:       { fontSize: typography.size.sm, fontWeight: typography.weight.medium, color: colors.textSecondary },
  typeLabelActive: { color: colors.brown, fontWeight: typography.weight.semibold },

  // Photos
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] },

  // Bottom
  bottomBar: {
    paddingHorizontal: spacing[5], paddingTop: spacing[4],
    backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border,
  },
});
