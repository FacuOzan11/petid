import React, { useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, typography } from '../theme';
import type { Reminder } from '../types';
import { triggerLight, triggerSuccess } from '../utils/haptics';

interface ReminderItemProps {
  reminder: Reminder;
  onToggle: () => void;
  onDelete?: () => void;
}

const SPECIES_EMOJI: Record<string, string> = {
  dog: '🐕',
  cat: '🐱',
  other: '🐾',
};

function isOverdue(dueDateStr: string | null | undefined): boolean {
  if (!dueDateStr) return false;
  return new Date(dueDateStr) < new Date();
}

function formatDueDate(dueDateStr: string): string {
  const date = new Date(dueDateStr);
  const now = new Date();
  const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Hoy';
  if (diffDays === 1) return 'Mañana';
  if (diffDays === -1) return 'Ayer';
  if (diffDays < 0) return `Hace ${Math.abs(diffDays)} días`;
  if (diffDays <= 7) return `En ${diffDays} días`;

  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
  });
}

export function ReminderItem({ reminder, onToggle, onDelete }: ReminderItemProps) {
  const checkOpacity = useSharedValue(reminder.completed ? 1 : 0);
  const checkScale = useSharedValue(reminder.completed ? 1 : 0.5);
  const textOpacity = useSharedValue(reminder.completed ? 0.5 : 1);

  useEffect(() => {
    checkOpacity.value = withTiming(reminder.completed ? 1 : 0, {
      duration: 200,
      easing: Easing.out(Easing.ease),
    });
    checkScale.value = withSpring(reminder.completed ? 1 : 0.5, {
      damping: 12,
      stiffness: 280,
    });
    textOpacity.value = withTiming(reminder.completed ? 0.5 : 1, {
      duration: 200,
    });
  }, [reminder.completed]);

  const checkAnimStyle = useAnimatedStyle(() => ({
    opacity: checkOpacity.value,
    transform: [{ scale: checkScale.value }],
  }));

  const textAnimStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  const handleToggle = () => {
    if (reminder.completed) {
      triggerLight();
    } else {
      triggerSuccess();
    }
    onToggle();
  };

  const overdue = isOverdue(reminder.due_date);
  const petEmoji = reminder.pets ? SPECIES_EMOJI[reminder.pets.species] ?? '🐾' : null;

  return (
    <View style={styles.row}>
      {/* Checkbox */}
      <Pressable
        onPress={handleToggle}
        style={[
          styles.checkbox,
          reminder.completed ? styles.checkboxChecked : styles.checkboxUnchecked,
        ]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: reminder.completed }}
        accessibilityLabel={`Marcar "${reminder.title}" como ${reminder.completed ? 'pendiente' : 'completado'}`}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Animated.View style={checkAnimStyle}>
          <Ionicons name="checkmark" size={14} color={colors.textInverse} />
        </Animated.View>
      </Pressable>

      {/* Content */}
      <Pressable style={styles.content} onPress={handleToggle}>
        <Animated.View style={textAnimStyle}>
          <Text
            style={[
              styles.title,
              reminder.completed && styles.titleCompleted,
            ]}
            numberOfLines={2}
          >
            {reminder.title}
          </Text>
        </Animated.View>

        <View style={styles.meta}>
          {/* Pet badge */}
          {reminder.pets && petEmoji && (
            <View style={styles.petBadge}>
              <Text style={styles.petEmoji}>{petEmoji}</Text>
              <Text style={styles.petName} numberOfLines={1}>
                {reminder.pets.name}
              </Text>
            </View>
          )}

          {/* Due date */}
          {reminder.due_date && (
            <View style={styles.dateRow}>
              <Ionicons
                name="time-outline"
                size={12}
                color={overdue && !reminder.completed ? colors.terra : colors.textMuted}
              />
              <Text
                style={[
                  styles.dateText,
                  overdue && !reminder.completed && styles.dateTextOverdue,
                ]}
              >
                {formatDueDate(reminder.due_date)}
              </Text>
            </View>
          )}
        </View>
      </Pressable>

      {/* Delete button */}
      {onDelete && (
        <Pressable
          onPress={onDelete}
          style={styles.deleteButton}
          accessibilityRole="button"
          accessibilityLabel="Eliminar recordatorio"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
    paddingVertical: spacing[3],
  } as ViewStyle,

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    flexShrink: 0,
  } as ViewStyle,

  checkboxUnchecked: {
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  } as ViewStyle,

  checkboxChecked: {
    backgroundColor: colors.green,
    borderWidth: 0,
  } as ViewStyle,

  content: {
    flex: 1,
    gap: spacing[1],
  } as ViewStyle,

  title: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.medium,
    color: colors.textPrimary,
    lineHeight: typography.size.base * typography.lineHeight.normal,
  } as TextStyle,

  titleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  } as TextStyle,

  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing[2],
  } as ViewStyle,

  petBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    backgroundColor: colors.bgAlt,
    borderRadius: radius.full,
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
  } as ViewStyle,

  petEmoji: {
    fontSize: 12,
  } as TextStyle,

  petName: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
    color: colors.textSecondary,
    maxWidth: 80,
  } as TextStyle,

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  } as ViewStyle,

  dateText: {
    fontSize: typography.size.xs,
    color: colors.textMuted,
    fontWeight: typography.weight.regular,
  } as TextStyle,

  dateTextOverdue: {
    color: colors.terra,
    fontWeight: typography.weight.medium,
  } as TextStyle,

  deleteButton: {
    padding: spacing[1],
    alignSelf: 'center',
  } as ViewStyle,
});
