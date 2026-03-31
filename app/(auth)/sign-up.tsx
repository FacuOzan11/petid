import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PillButton } from '../../components/PillButton';
import { InputField } from '../../components/InputField';
import { signUp } from '../../services/auth.service';
import { colors, spacing, radius, typography, shadow } from '../../theme';

export default function SignUp() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Por favor completá todos los campos.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setError(null);
    setLoading(true);
    const { error: err } = await signUp(email.trim(), password, fullName.trim());
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Crear cuenta</Text>
            <Text style={styles.subtitle}>
              Unite a PetID y protegé a tu mascota
            </Text>
          </View>

          {/* Form card */}
          <View style={styles.card}>
            <InputField
              label="Nombre completo"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Tu nombre"
              autoCapitalize="words"
              autoCorrect={false}
            />

            <InputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="tu@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <InputField
              label="Contraseña"
              value={password}
              onChangeText={setPassword}
              placeholder="Mínimo 6 caracteres"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />

            <InputField
              label="Confirmar contraseña"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Repetí tu contraseña"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <PillButton
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              onPress={handleSignUp}
              hapticType="success"
            >
              Crear cuenta
            </PillButton>
          </View>

          {/* Back to sign in */}
          <PillButton
            variant="ghost"
            size="md"
            fullWidth
            onPress={() => router.back()}
            style={styles.backBtn}
          >
            Ya tengo cuenta
          </PillButton>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  } as ViewStyle,

  flex: {
    flex: 1,
  } as ViewStyle,

  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing[6],
    paddingTop: spacing[8],
    paddingBottom: spacing[8],
    gap: spacing[5],
  } as ViewStyle,

  // ─── Header ───
  header: {
    gap: spacing[2],
    paddingBottom: spacing[2],
  } as ViewStyle,

  title: {
    fontSize: typography.size['2xl'],
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    letterSpacing: -1,
  } as TextStyle,

  subtitle: {
    fontSize: typography.size.base,
    color: colors.textSecondary,
    letterSpacing: -0.2,
  } as TextStyle,

  // ─── Card ───
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing[6],
    gap: spacing[4],
    ...shadow.sm,
  } as ViewStyle,

  errorText: {
    fontSize: typography.size.sm,
    color: colors.terra,
    fontWeight: typography.weight.medium,
    textAlign: 'center',
    backgroundColor: `${colors.terra}12`,
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    borderRadius: radius.md,
    overflow: 'hidden',
  } as TextStyle,

  backBtn: {
    marginTop: spacing[2],
  } as ViewStyle,
});
