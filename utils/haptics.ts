/**
 * Centralized haptics utility.
 * Native → expo-haptics (iOS + Android)
 * Web   → navigator.vibrate()
 * Unsupported → silent fail
 */

import { Platform } from 'react-native';

// Lazy import to avoid crash on platforms without expo-haptics
let Haptics: typeof import('expo-haptics') | null = null;

const loadHaptics = async () => {
  if (Platform.OS !== 'web') {
    try {
      Haptics = await import('expo-haptics');
    } catch {
      Haptics = null;
    }
  }
};

// Pre-load on module init
loadHaptics();

const webVibrate = (pattern: number | number[]) => {
  if (
    Platform.OS === 'web' &&
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  ) {
    navigator.vibrate(pattern);
  }
};

/** Light tap feedback — use for most button presses */
export const triggerLight = async (): Promise<void> => {
  try {
    if (Platform.OS !== 'web' && Haptics) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else {
      webVibrate(10);
    }
  } catch {
    // Silent fail on unsupported devices
  }
};

/** Medium impact — use for selections and toggles */
export const triggerMedium = async (): Promise<void> => {
  try {
    if (Platform.OS !== 'web' && Haptics) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      webVibrate(20);
    }
  } catch {}
};

/** Success notification — use after save, QR load, scan detected */
export const triggerSuccess = async (): Promise<void> => {
  try {
    if (Platform.OS !== 'web' && Haptics) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      webVibrate([15, 30, 15]);
    }
  } catch {}
};

/** Warning notification — use on form errors, missing status */
export const triggerWarning = async (): Promise<void> => {
  try {
    if (Platform.OS !== 'web' && Haptics) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else {
      webVibrate([30, 20, 30, 20, 60]);
    }
  } catch {}
};

/** Selection feedback — use on chip/tab selects */
export const triggerSelection = async (): Promise<void> => {
  try {
    if (Platform.OS !== 'web' && Haptics) {
      await Haptics.selectionAsync();
    } else {
      webVibrate(5);
    }
  } catch {}
};
