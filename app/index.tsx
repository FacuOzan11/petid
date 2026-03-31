import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { colors } from '../theme';

/**
 * Cold-start entry point.
 * Checks auth state + onboarding and redirects accordingly.
 * The AuthGuard in _layout.tsx handles subsequent auth changes.
 */
export default function Index() {
  useEffect(() => {
    async function bootstrap() {
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        router.replace('/(tabs)');
        return;
      }

      const onboarded = await AsyncStorage.getItem('petid:onboarded');
      if (!onboarded) {
        router.replace('/onboarding');
      } else {
        router.replace('/(auth)/sign-in');
      }
    }

    bootstrap();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.brown} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
});
