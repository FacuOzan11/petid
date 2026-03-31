import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PillButton } from '../../components/PillButton';
import { InputField } from '../../components/InputField';
import { forgotPassword } from '../../services/auth.service';
import { colors, spacing, radius, typography, shadow } from '../../theme';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSend = async () => {
    if (!email.trim()) {
      setError('Por favor ingresá tu email.');
      return;
    }
    setError(null);
    setLoading(true);
    const { error: err } = await forgotPassword(email.trim());
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    setSuccess(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.container}>
        {/* Back button */}
        <View style={styles.backRow}>
          <PillButton
            variant="ghost"
            size="sm"
            onPress={() => router.back()}
          >
            ← Volver
          </PillButton>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.iconWrap}>
            <Text style={styles.iconEmoji}>🔑</Text>
          </View>

          <View style={styles.textBlock}>
            <Text style={styles.title}>Recuperar contraseña</Text>
            <Text style={styles.subtitle}>
              Te enviaremos un email para restablecer tu contraseña
            </Text>
          </View>

          {success ? (
            <View style={styles.successCard}>
              <Text style={styles.successText}>
                ✓ Revisa tu email
              </Text>
              <Text style={styles.successHint}>
                Enviamos las instrucciones a {email.trim()}
              </Text>
            </View>
          ) : (
            <View style={styles.card}>
              <InputField
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="tu@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <PillButton
                variant="primary"
                size="lg"
                fullWidth
                loading={loading}
                onPress={handleSend}
                hapticType="success"
              >
                Enviar email
              </PillButton>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  } as ViewStyle,

  container: {
    flex: 1,
    paddingHorizontal: spacing[6],
  } as ViewStyle,

  backRow: {
    alignItems: 'flex-start',
    paddingTop: spacing[2],
    marginLeft: -spacing[3],
  } as ViewStyle,

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[6],
    paddingBottom: spacing[12],
  } as ViewStyle,

  // ─── Icon ───
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    backgroundColor: colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,

  iconEmoji: {
    fontSize: 40,
    lineHeight: 48,
  } as TextStyle,

  // ─── Text ───
  textBlock: {
    alignItems: 'center',
    gap: spacing[2],
    maxWidth: 300,
  } as ViewStyle,

  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.8,
  } as TextStyle,

  subtitle: {
    fontSize: typography.size.base,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.size.base * 1.5,
    letterSpacing: -0.1,
  } as TextStyle,

  // ─── Card ───
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing[6],
    gap: spacing[4],
    width: '100%',
    ...shadow.sm,
  } as ViewStyle,

  errorText: {
    fontSize: typography.size.sm,
    color: colors.terra,
    fontWeight: typography.weight.medium,
    textAlign: 'center',
  } as TextStyle,

  // ─── Success ───
  successCard: {
    backgroundColor: colors.safeBg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: `${colors.safe}33`,
    padding: spacing[6],
    alignItems: 'center',
    gap: spacing[2],
    width: '100%',
  } as ViewStyle,

  successText: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.safe,
    textAlign: 'center',
  } as TextStyle,

  successHint: {
    fontSize: typography.size.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.size.sm * 1.5,
  } as TextStyle,
});
