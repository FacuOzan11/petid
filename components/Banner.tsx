import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { colors, spacing, radius, typography } from '../theme';
import { triggerLight } from '../utils/haptics';

type BannerType = 'vet' | 'store' | 'insurance';

const CONFIGS: Record<BannerType, {
  icon: string;
  label: string;
  accent: string;
  accentBg: string;
}> = {
  vet: {
    icon: '🩺',
    label: 'Vet Partner',
    accent: colors.green,
    accentBg: colors.safeBg,
  },
  store: {
    icon: '🛍️',
    label: 'Pet Store',
    accent: colors.brown,
    accentBg: colors.beige,
  },
  insurance: {
    icon: '🛡️',
    label: 'Insurance',
    accent: colors.terra,
    accentBg: colors.missingBg,
  },
};

interface BannerProps {
  type?: BannerType;
  headline: string;
  body?: string;
  ctaLabel?: string;
  onCtaPress?: () => void;
  onDismiss?: () => void;
}

export function Banner({
  type = 'vet',
  headline,
  body,
  ctaLabel = 'Learn more',
  onCtaPress,
  onDismiss,
}: BannerProps) {
  const config = CONFIGS[type];

  return (
    <View style={[styles.container, { backgroundColor: config.accentBg }]}>
      {/* Left accent bar */}
      <View style={[styles.accentBar, { backgroundColor: config.accent }]} />

      <View style={styles.inner}>
        {/* Content row */}
        <View style={styles.contentRow}>
          <View style={[styles.iconWrap, { backgroundColor: `${config.accent}1F` }]}>
            <Text style={styles.icon}>{config.icon}</Text>
          </View>
          <View style={styles.textBlock}>
            <Text style={[styles.label, { color: config.accent }]}>
              {config.label}
            </Text>
            <Text style={styles.headline}>{headline}</Text>
            {body && <Text style={styles.body}>{body}</Text>}
          </View>
        </View>

        {/* Footer row */}
        <View style={styles.footer}>
          <Pressable
            style={[styles.cta, { borderColor: `${config.accent}4D` }]}
            onPress={() => {
              triggerLight();
              onCtaPress?.();
            }}
          >
            <Text style={[styles.ctaLabel, { color: config.accent }]}>
              {ctaLabel}
            </Text>
          </Pressable>

          {onDismiss && (
            <Pressable
              style={styles.dismissBtn}
              onPress={() => {
                triggerLight();
                onDismiss();
              }}
              hitSlop={8}
            >
              <Text style={styles.dismissLabel}>×</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'transparent',
  } as ViewStyle,

  accentBar: {
    width: 4,
  } as ViewStyle,

  inner: {
    flex: 1,
    padding: spacing[4],
    gap: spacing[3],
  } as ViewStyle,

  contentRow: {
    flexDirection: 'row',
    gap: spacing[3],
    alignItems: 'flex-start',
  } as ViewStyle,

  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  } as ViewStyle,

  icon: {
    fontSize: 18,
  },

  textBlock: {
    flex: 1,
    gap: 2,
  } as ViewStyle,

  label: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  headline: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.textPrimary,
    marginTop: 2,
    lineHeight: typography.size.sm * typography.lineHeight.tight,
  },

  body: {
    fontSize: typography.size.xs,
    color: colors.textSecondary,
    marginTop: 2,
    lineHeight: typography.size.xs * typography.lineHeight.normal,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  } as ViewStyle,

  cta: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: radius.full,
    borderWidth: 1.5,
  } as ViewStyle,

  ctaLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },

  dismissBtn: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  } as ViewStyle,

  dismissLabel: {
    fontSize: 18,
    color: colors.textMuted,
    lineHeight: 22,
  },
});
