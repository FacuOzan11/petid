import React from 'react';
import { View, Text, Pressable, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { colors, spacing, typography } from '../theme';
import { triggerLight } from '../utils/haptics';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface TabConfig {
  activeIcon: IoniconsName;
  inactiveIcon: IoniconsName;
  label: string;
}

const TAB_CONFIG: Record<string, TabConfig> = {
  index: {
    activeIcon: 'home',
    inactiveIcon: 'home-outline',
    label: 'Inicio',
  },
  qr: {
    activeIcon: 'qr-code',
    inactiveIcon: 'qr-code-outline',
    label: 'Identidad',
  },
  carnet: {
    activeIcon: 'document-text',
    inactiveIcon: 'document-text-outline',
    label: 'Carnet',
  },
  locales: {
    activeIcon: 'map',
    inactiveIcon: 'map-outline',
    label: 'Locales',
  },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface TabItemProps {
  config: TabConfig;
  isActive: boolean;
  onPress: () => void;
}

function TabItem({ config, isActive, onPress }: TabItemProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 12, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 10, stiffness: 200 });
  };

  const handlePress = () => {
    triggerLight();
    onPress();
  };

  return (
    <AnimatedPressable
      style={[styles.tabItem, animatedStyle]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={config.label}
    >
      <Ionicons
        name={isActive ? config.activeIcon : config.inactiveIcon}
        size={24}
        color={isActive ? colors.brown : colors.textMuted}
      />
      <Text
        style={[
          styles.tabLabel,
          isActive ? styles.tabLabelActive : styles.tabLabelInactive,
        ]}
        numberOfLines={1}
      >
        {config.label}
      </Text>
    </AnimatedPressable>
  );
}

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const config = TAB_CONFIG[route.name] ?? {
          activeIcon: 'ellipse' as IoniconsName,
          inactiveIcon: 'ellipse-outline' as IoniconsName,
          label: route.name,
        };

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <TabItem
            key={route.key}
            config={config}
            isActive={isFocused}
            onPress={onPress}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    height: 64,
    alignItems: 'center',
  } as ViewStyle,

  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1],
    height: '100%',
  } as ViewStyle,

  tabLabel: {
    fontSize: typography.size.xs,
    letterSpacing: 0.1,
  } as TextStyle,

  tabLabelActive: {
    color: colors.brown,
    fontWeight: typography.weight.bold,
  } as TextStyle,

  tabLabelInactive: {
    color: colors.textMuted,
    fontWeight: typography.weight.regular,
  } as TextStyle,
});
