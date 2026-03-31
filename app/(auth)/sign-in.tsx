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
import Svg, { Path } from 'react-native-svg';

import { PillButton } from '../../components/PillButton';
import { InputField } from '../../components/InputField';
import { signIn, signInWithGoogle } from '../../services/auth.service';
import { colors, spacing, radius, typography, shadow } from '../../theme';

function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <Path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <Path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <Path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </Svg>
  );
}

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Completá todos los campos.');
      return;
    }
    setError(null);
    setLoading(true);
    const { error: err } = await signIn(email.trim(), password);
    setLoading(false);
    if (err) {
      setError(err);
      return;
    }
    router.replace('/(tabs)');
  };

  const handleGoogle = async () => {
    setError(null);
    setGoogleLoading(true);
    const { error: err } = await signInWithGoogle();
    setGoogleLoading(false);
    if (err) {
      // Don't show error for cancelled flows
      if (!err.includes('cancelado')) {
        setError(err);
      }
      return;
    }
    // AuthGuard in _layout.tsx handles redirect via onAuthStateChange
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
          {/* Logo area */}
          <View style={styles.logoArea}>
            <Text style={styles.logoEmoji}>🐾</Text>
            <Text style={styles.logoTitle}>PetID</Text>
            <Text style={styles.logoSubtitle}>La identidad digital de tu mascota</Text>
          </View>

          {/* Form card */}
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

            <InputField
              label="Contraseña"
              value={password}
              onChangeText={setPassword}
              placeholder="Tu contraseña"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <PillButton
              variant="ghost"
              size="sm"
              onPress={() => router.push('/(auth)/forgot-password')}
              style={styles.forgotBtn}
            >
              Olvidé mi contraseña
            </PillButton>

            <PillButton
              variant="primary"
              size="lg"
              fullWidth
              loading={loading}
              onPress={handleSignIn}
              hapticType="success"
            >
              Iniciar sesión
            </PillButton>
          </View>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>o continuá con</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google */}
          <PillButton
            variant="secondary"
            size="lg"
            fullWidth
            loading={googleLoading}
            onPress={handleGoogle}
            icon={<GoogleLogo size={20} />}
            iconPosition="left"
          >
            Google
          </PillButton>

          {/* Create account */}
          <PillButton
            variant="ghost"
            size="md"
            fullWidth
            onPress={() => router.push('/(auth)/sign-up')}
            style={styles.createBtn}
          >
            ¿No tenés cuenta? Crear cuenta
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

  // ─── Logo ───
  logoArea: {
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[6],
  } as ViewStyle,

  logoEmoji: {
    fontSize: 56,
    lineHeight: 68,
  } as TextStyle,

  logoTitle: {
    fontSize: typography.size['2xl'],
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    letterSpacing: -1,
  } as TextStyle,

  logoSubtitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.regular,
    color: colors.textSecondary,
    textAlign: 'center',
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
    ...shadow.sm,
  } as ViewStyle,

  forgotBtn: {
    alignSelf: 'flex-end',
    marginTop: -spacing[2],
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

  // ─── Divider ───
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  } as ViewStyle,

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  } as ViewStyle,

  dividerText: {
    fontSize: typography.size.xs,
    color: colors.textMuted,
    fontWeight: typography.weight.medium,
    letterSpacing: 0.2,
  } as TextStyle,

  createBtn: {
    marginTop: spacing[2],
  } as ViewStyle,
});
