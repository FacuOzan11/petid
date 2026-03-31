import React from 'react';
import { View, Text, Pressable, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, typography, shadow } from '../theme';
import type { PetVaccine } from '../types';

interface VaccineCardProps {
  vaccine: PetVaccine;
  onDelete?: () => void;
}

type DueDateStatus = 'future' | 'soon' | 'overdue';

function getDueDateStatus(dueDateStr: string | null | undefined): DueDateStatus | null {
  if (!dueDateStr) return null;
  const now = new Date();
  const due = new Date(dueDateStr);
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'overdue';
  if (diffDays <= 30) return 'soon';
  return 'future';
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const DUE_DATE_COLORS: Record<DueDateStatus, string> = {
  future: colors.green,
  soon: '#D97706',
  overdue: colors.terra,
};

const DUE_DATE_LABELS: Record<DueDateStatus, string> = {
  future: 'Próximo refuerzo',
  soon: 'Próximo refuerzo (pronto)',
  overdue: 'Refuerzo vencido',
};

export function VaccineCard({ vaccine, onDelete }: VaccineCardProps) {
  const applicationDate = new Date(vaccine.application_date);
  const now = new Date();
  const isNextDueFuture =
    !vaccine.next_due_date || new Date(vaccine.next_due_date) > now;

  const dotColor = isNextDueFuture ? colors.green : colors.terra;
  const dueDateStatus = getDueDateStatus(vaccine.next_due_date);

  return (
    <View style={styles.wrapper}>
      {/* Timeline column */}
      <View style={styles.timeline}>
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
        <View style={[styles.line, { backgroundColor: dotColor + '33' }]} />
      </View>

      {/* Card */}
      <View style={[styles.card, { borderLeftColor: dotColor }]}>
        <View style={styles.header}>
          <Text style={styles.vaccineName} numberOfLines={2}>
            {vaccine.vaccine_name}
          </Text>
          {onDelete && (
            <Pressable
              onPress={onDelete}
              style={styles.deleteButton}
              accessibilityRole="button"
              accessibilityLabel="Eliminar vacuna"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="trash-outline" size={18} color={colors.terra} />
            </Pressable>
          )}
        </View>

        {/* Application date */}
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
          <Text style={styles.dateText}>{formatDate(vaccine.application_date)}</Text>
        </View>

        {/* Vet + City */}
        {(vaccine.veterinarian || vaccine.city) && (
          <View style={styles.metaRow}>
            {vaccine.veterinarian && (
              <View style={styles.metaItem}>
                <Ionicons name="person-outline" size={13} color={colors.textMuted} />
                <Text style={styles.metaText} numberOfLines={1}>
                  {vaccine.veterinarian}
                </Text>
              </View>
            )}
            {vaccine.city && (
              <View style={styles.metaItem}>
                <Ionicons name="location-outline" size={13} color={colors.textMuted} />
                <Text style={styles.metaText} numberOfLines={1}>
                  {vaccine.city}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Next due date */}
        {vaccine.next_due_date && dueDateStatus && (
          <View style={[styles.dueDateRow, { backgroundColor: DUE_DATE_COLORS[dueDateStatus] + '18' }]}>
            <Ionicons
              name="time-outline"
              size={13}
              color={DUE_DATE_COLORS[dueDateStatus]}
            />
            <Text style={[styles.dueDateLabel, { color: DUE_DATE_COLORS[dueDateStatus] }]}>
              {DUE_DATE_LABELS[dueDateStatus]}:
            </Text>
            <Text style={[styles.dueDateValue, { color: DUE_DATE_COLORS[dueDateStatus] }]}>
              {formatDate(vaccine.next_due_date)}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
  } as ViewStyle,

  timeline: {
    alignItems: 'center',
    paddingTop: spacing[3],
    width: 16,
  } as ViewStyle,

  dot: {
    width: 12,
    height: 12,
    borderRadius: radius.full,
    zIndex: 1,
  } as ViewStyle,

  line: {
    width: 2,
    flex: 1,
    minHeight: 40,
    marginTop: spacing[1],
    borderRadius: radius.full,
  } as ViewStyle,

  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing[3],
    borderLeftWidth: 3,
    gap: spacing[2],
    marginBottom: spacing[3],
    ...shadow.sm,
  } as ViewStyle,

  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing[2],
  } as ViewStyle,

  vaccineName: {
    flex: 1,
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.textPrimary,
    lineHeight: typography.size.base * typography.lineHeight.tight,
  } as TextStyle,

  deleteButton: {
    padding: spacing[1],
  } as ViewStyle,

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  } as ViewStyle,

  dateText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
    color: colors.textSecondary,
  } as TextStyle,

  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
  } as ViewStyle,

  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  } as ViewStyle,

  metaText: {
    fontSize: typography.size.xs,
    color: colors.textMuted,
    fontWeight: typography.weight.regular,
  } as TextStyle,

  dueDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: radius.sm,
    flexWrap: 'wrap',
  } as ViewStyle,

  dueDateLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  } as TextStyle,

  dueDateValue: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
  } as TextStyle,
});
