import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Dimensions,
  type ViewToken,
  type ViewStyle,
  type TextStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { PillButton } from '../components/PillButton';
import { colors, spacing, radius, typography } from '../theme';

const markOnboarded = () => AsyncStorage.setItem('petid:onboarded', 'true');

const { width: SCREEN_W } = Dimensions.get('window');

interface Slide {
  id: string;
  emoji: string;
  title: string;
  description: string;
}

const SLIDES: Slide[] = [
  {
    id: 'identity',
    emoji: '🐾',
    title: 'La identidad digital\nde tu mascota',
    description:
      'Crea el perfil digital de tu mascota y generá un código QR único',
  },
  {
    id: 'vaccinations',
    emoji: '📋',
    title: 'Carnet de\nvacunación digital',
    description:
      'Registrá todas las vacunas y recordatorios de tu mascota en un solo lugar',
  },
  {
    id: 'explore',
    emoji: '🗺️',
    title: 'Descubrí locales\ncerca tuyo',
    description:
      'Encontrá veterinarias, hoteles caninos, paseadores y pet shops',
  },
];

function DotIndicator({ active }: { active: boolean }) {
  const width = useSharedValue(active ? 24 : 8);

  React.useEffect(() => {
    width.value = withSpring(active ? 24 : 8, { damping: 15, stiffness: 200 });
  }, [active, width]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: width.value,
    backgroundColor: active ? colors.brown : colors.border,
  }));

  return <Animated.View style={[styles.dot, animatedStyle]} />;
}

function SlideItem({ item }: { item: Slide }) {
  return (
    <View style={[styles.slide, { width: SCREEN_W }]}>
      {/* Illustration area */}
      <View style={styles.illustrationWrap}>
        <View style={styles.illustrationRect}>
          <Text style={styles.illustrationEmoji}>{item.emoji}</Text>
        </View>
      </View>

      {/* Copy */}
      <View style={styles.copyWrap}>
        <Text style={styles.slideTitle}>{item.title}</Text>
        <Text style={styles.slideDescription}>{item.description}</Text>
      </View>
    </View>
  );
}

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatRef = useRef<FlatList<Slide>>(null);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems[0]?.index != null) {
        setCurrentIndex(viewableItems[0].index);
      }
    },
  ).current;

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;

  const handleNext = useCallback(async () => {
    if (currentIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    } else {
      await markOnboarded();
      router.replace('/(auth)/sign-in');
    }
  }, [currentIndex]);

  const handleSkip = useCallback(async () => {
    await markOnboarded();
    router.replace('/(auth)/sign-in');
  }, []);

  const isLast = currentIndex === SLIDES.length - 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Skip button */}
      <View style={[styles.header, { paddingTop: spacing[2] }]}>
        <PillButton
          variant="ghost"
          size="sm"
          onPress={handleSkip}
          style={styles.skipBtn}
        >
          Saltar
        </PillButton>
      </View>

      {/* Slides */}
      <FlatList
        ref={flatRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        style={styles.flatlist}
        renderItem={({ item }) => <SlideItem item={item} />}
        scrollEnabled
      />

      {/* Footer */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, spacing[6]) },
        ]}
      >
        {/* Dots */}
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <DotIndicator key={s.id} active={i === currentIndex} />
          ))}
        </View>

        {/* CTA button */}
        <PillButton
          variant="primary"
          size="lg"
          fullWidth
          onPress={handleNext}
          hapticType="light"
        >
          {isLast ? 'Comenzar' : 'Siguiente'}
        </PillButton>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  } as ViewStyle,

  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing[6],
    minHeight: 44,
    alignItems: 'center',
  } as ViewStyle,

  skipBtn: {
    marginRight: -spacing[3],
  } as ViewStyle,

  flatlist: {
    flex: 1,
  } as ViewStyle,

  // ─── Slide ───
  slide: {
    flex: 1,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[4],
    gap: spacing[8],
  } as ViewStyle,

  illustrationWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,

  illustrationRect: {
    width: '85%',
    aspectRatio: 1,
    borderRadius: radius.xl,
    backgroundColor: colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,

  illustrationEmoji: {
    fontSize: 80,
    lineHeight: 96,
    textAlign: 'center',
  } as TextStyle,

  // ─── Copy ───
  copyWrap: {
    alignItems: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[2],
  } as ViewStyle,

  slideTitle: {
    fontSize: typography.size['2xl'],
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.8,
    lineHeight: typography.size['2xl'] * 1.2,
  } as TextStyle,

  slideDescription: {
    fontSize: typography.size.base,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.size.base * 1.6,
    letterSpacing: -0.1,
  } as TextStyle,

  // ─── Footer ───
  footer: {
    paddingHorizontal: spacing[6],
    paddingTop: spacing[5],
    gap: spacing[5],
  } as ViewStyle,

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[2],
  } as ViewStyle,

  dot: {
    height: 8,
    borderRadius: radius.full,
  } as ViewStyle,
});
