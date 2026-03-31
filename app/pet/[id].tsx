import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Linking, Alert, Platform, ScrollView,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { PetAvatar } from '../../components/PetAvatar';
import { StatusBadge } from '../../components/StatusBadge';
import { PillButton } from '../../components/PillButton';
import { getPetById } from '../../services/pets.service';
import { supabase } from '../../lib/supabase';
import { triggerSuccess, triggerWarning } from '../../utils/haptics';
import { colors, spacing, radius, typography, shadow } from '../../theme';
import type { Pet } from '../../types';

/**
 * Public scan preview — accessible via deep link petid://pet/<id>.
 * No authentication required. Pet data is fetched from Supabase.
 */
export default function ScanPreviewScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [pet, setPet] = useState<Pet | null>(null);
  const [ownerName, setOwnerName] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) { setNotFound(true); setLoading(false); return; }

    getPetById(id).then(async ({ data, error }) => {
      if (error || !data) {
        setNotFound(true);
      } else {
        setPet(data);
        if (data.status === 'missing') triggerWarning();
        else triggerSuccess();

        // Fetch owner name
        const { data: user } = await supabase
          .from('users')
          .select('full_name')
          .eq('id', data.user_id)
          .single();
        if (user) setOwnerName(user.full_name ?? 'Dueño');
      }
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Cargando perfil…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (notFound || !pet) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.centered}>
          <Text style={styles.notFoundIcon}>🔍</Text>
          <Text style={styles.notFoundTitle}>Perfil no encontrado</Text>
          <Text style={styles.notFoundSub}>
            Este código QR no tiene un perfil asociado.{'\n\n'}
            Si encontraste una mascota, contactá a un refugio local.
          </Text>
        </Animated.View>
      </SafeAreaView>
    );
  }

  const isMissing = pet.status === 'missing';

  const openDialer = () =>
    Alert.alert('Llamar al dueño', `¿Querés llamar a ${ownerName}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Llamar', onPress: () => triggerSuccess() },
    ]);

  const openSMS = () => triggerSuccess();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing[8] }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Missing alert */}
        {isMissing && (
          <Animated.View entering={FadeIn.duration(300)} style={styles.alertBanner}>
            <Text style={styles.alertTitle}>🚨 ¡Esta mascota está perdida!</Text>
            <Text style={styles.alertBody}>
              Por favor contactá al dueño de inmediato. Están buscando a {pet.name}.
            </Text>
          </Animated.View>
        )}

        {/* Hero */}
        <Animated.View entering={ZoomIn.delay(80).duration(400).springify()} style={styles.heroCard}>
          <View style={styles.avatarWrap}>
            <PetAvatar uri={pet.photo_url} name={pet.name} species={pet.species} size="2xl" />
          </View>
          <Text style={styles.petName}>{pet.name}</Text>
          {(pet.breed || pet.birthdate) && (
            <Text style={styles.petMeta}>
              {[pet.breed, pet.birthdate ? `Nac. ${pet.birthdate.split('-')[0]}` : null]
                .filter(Boolean).join(' · ')}
            </Text>
          )}
          <StatusBadge status={pet.status} />
          <View style={styles.speciesChip}>
            <Text style={styles.speciesText}>
              {pet.species === 'dog' ? '🐶 Perro' : pet.species === 'cat' ? '🐱 Gato' : '🐾 Mascota'}
            </Text>
          </View>
        </Animated.View>

        {/* Owner */}
        {ownerName ? (
          <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.ownerCard}>
            <View style={styles.ownerIcon}><Text style={{ fontSize: 22 }}>👤</Text></View>
            <View style={{ flex: 1, gap: spacing[1] }}>
              <Text style={styles.ownerLabel}>Dueño / Dueña</Text>
              <Text style={styles.ownerName}>{ownerName}</Text>
            </View>
          </Animated.View>
        ) : null}

        {/* Contact */}
        <Animated.View entering={FadeInDown.delay(280).duration(400)} style={styles.contactSection}>
          <Text style={styles.sectionTitle}>Contactar al dueño</Text>
          <PillButton variant="green" size="lg" fullWidth hapticType="success" onPress={openDialer}>
            📞 Llamar al dueño
          </PillButton>
          <PillButton variant="secondary" size="lg" fullWidth hapticType="light" onPress={openSMS}>
            💬 Enviar mensaje
          </PillButton>
        </Animated.View>

        {/* Footer */}
        <Animated.View entering={FadeInDown.delay(360).duration(400)} style={styles.footer}>
          <Text style={styles.footerText}>🐾 PetID — Identidad digital para mascotas</Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[8], gap: spacing[4] },
  loadingText: { fontSize: typography.size.base, color: colors.textMuted },
  notFoundIcon: { fontSize: 56 },
  notFoundTitle: { fontSize: typography.size.xl, fontWeight: typography.weight.bold, color: colors.textPrimary },
  notFoundSub: { fontSize: typography.size.sm, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },

  content: { paddingHorizontal: spacing[5], paddingTop: spacing[5], gap: spacing[5] },
  alertBanner: {
    backgroundColor: '#FEF2F2', borderRadius: radius.lg, padding: spacing[5],
    gap: spacing[2], borderLeftWidth: 4, borderLeftColor: '#EF4444',
  },
  alertTitle: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: '#991B1B' },
  alertBody: { fontSize: typography.size.sm, color: '#7F1D1D', lineHeight: 20 },

  heroCard: {
    backgroundColor: colors.bgAlt, borderRadius: radius.xl, padding: spacing[6],
    alignItems: 'center', gap: spacing[3], ...shadow.md,
  },
  avatarWrap: { borderRadius: radius.full, overflow: 'hidden', marginBottom: spacing[2] },
  petName: { fontSize: typography.size['2xl'], fontWeight: typography.weight.bold, color: colors.textPrimary, letterSpacing: -1 },
  petMeta: { fontSize: typography.size.sm, color: colors.textSecondary },
  speciesChip: { paddingHorizontal: spacing[4], paddingVertical: spacing[2], borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  speciesText: { fontSize: typography.size.sm, color: colors.textSecondary },

  ownerCard: { flexDirection: 'row', alignItems: 'center', gap: spacing[4], backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing[4], ...shadow.sm },
  ownerIcon: { width: 48, height: 48, borderRadius: radius.full, backgroundColor: colors.bgAlt, alignItems: 'center', justifyContent: 'center' },
  ownerLabel: { fontSize: typography.size.xs, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  ownerName: { fontSize: typography.size.lg, fontWeight: typography.weight.semibold, color: colors.textPrimary },

  contactSection: { gap: spacing[3] },
  sectionTitle: { fontSize: typography.size.xs, fontWeight: typography.weight.semibold, textTransform: 'uppercase', letterSpacing: 0.8, color: colors.textMuted },

  footer: { alignItems: 'center', paddingTop: spacing[4] },
  footerText: { fontSize: typography.size.xs, color: colors.textMuted },
});
