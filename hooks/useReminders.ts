import { useCallback, useEffect, useState } from 'react';

import {
  createReminder as createReminderService,
  deleteReminder as deleteReminderService,
  getReminders,
  toggleReminder as toggleReminderService,
} from '../services/reminders.service';
import { Reminder, ReminderInsert } from '../types';

// ─── Hook ──────────────────────────────────────────────────────────────────────

interface UseRemindersReturn {
  reminders: Reminder[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createReminder: (data: ReminderInsert) => Promise<Reminder | null>;
  toggleReminder: (reminderId: string, completed: boolean) => Promise<Reminder | null>;
  deleteReminder: (reminderId: string) => Promise<boolean>;
}

export function useReminders(userId?: string): UseRemindersReturn {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ─── Fetch ────────────────────────────────────────────────────────────────────

  const refresh = useCallback(async () => {
    if (!userId) {
      setReminders([]);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await getReminders(userId);

    if (fetchError) {
      setError(fetchError);
    } else {
      setReminders(data ?? []);
    }

    setLoading(false);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // ─── Create ───────────────────────────────────────────────────────────────────

  const createReminder = useCallback(
    async (data: ReminderInsert): Promise<Reminder | null> => {
      const { data: newReminder, error: createError } =
        await createReminderService(data);

      if (createError) {
        setError(createError);
        return null;
      }

      if (newReminder) {
        setReminders((prev) => {
          // Insert and re-sort: incomplete first, then by due_date ascending
          const updated = [newReminder, ...prev];
          return sortReminders(updated);
        });
      }

      return newReminder;
    },
    [],
  );

  // ─── Toggle ───────────────────────────────────────────────────────────────────

  const toggleReminder = useCallback(
    async (
      reminderId: string,
      completed: boolean,
    ): Promise<Reminder | null> => {
      const { data: toggled, error: toggleError } = await toggleReminderService(
        reminderId,
        completed,
      );

      if (toggleError) {
        setError(toggleError);
        return null;
      }

      if (toggled) {
        setReminders((prev) => {
          const updated = prev.map((r) => (r.id === reminderId ? toggled : r));
          return sortReminders(updated);
        });
      }

      return toggled;
    },
    [],
  );

  // ─── Delete ───────────────────────────────────────────────────────────────────

  const deleteReminder = useCallback(
    async (reminderId: string): Promise<boolean> => {
      const { error: deleteError } = await deleteReminderService(reminderId);

      if (deleteError) {
        setError(deleteError);
        return false;
      }

      setReminders((prev) => prev.filter((r) => r.id !== reminderId));
      return true;
    },
    [],
  );

  return {
    reminders,
    loading,
    error,
    refresh,
    createReminder,
    toggleReminder,
    deleteReminder,
  };
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function sortReminders(reminders: Reminder[]): Reminder[] {
  return [...reminders].sort((a, b) => {
    // Incomplete before complete
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    // Null due_dates go to the end
    if (!a.due_date && !b.due_date) return 0;
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;
    return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
  });
}
