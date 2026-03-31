import { supabase } from '../lib/supabase';
import { ApiResult, Reminder, ReminderInsert } from '../types';

// ─── Get Reminders ─────────────────────────────────────────────────────────────

export async function getReminders(
  userId: string,
): Promise<ApiResult<Reminder[]>> {
  try {
    const { data, error } = await supabase
      .from('reminders')
      .select(
        `
        *,
        pets (
          id,
          name,
          species
        )
        `,
      )
      .eq('user_id', userId)
      .order('completed', { ascending: true })
      .order('due_date', { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data: data as Reminder[], error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo cargar los recordatorios.';
    return { data: null, error: msg };
  }
}

// ─── Create Reminder ───────────────────────────────────────────────────────────

export async function createReminder(
  reminderData: ReminderInsert,
): Promise<ApiResult<Reminder>> {
  try {
    const { data, error } = await supabase
      .from('reminders')
      .insert(reminderData)
      .select(
        `
        *,
        pets (
          id,
          name,
          species
        )
        `,
      )
      .single();

    if (error) return { data: null, error: error.message };
    return { data: data as Reminder, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo crear el recordatorio.';
    return { data: null, error: msg };
  }
}

// ─── Toggle Reminder ───────────────────────────────────────────────────────────

export async function toggleReminder(
  reminderId: string,
  completed: boolean,
): Promise<ApiResult<Reminder>> {
  try {
    const { data, error } = await supabase
      .from('reminders')
      .update({ completed })
      .eq('id', reminderId)
      .select(
        `
        *,
        pets (
          id,
          name,
          species
        )
        `,
      )
      .single();

    if (error) return { data: null, error: error.message };
    return { data: data as Reminder, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo actualizar el recordatorio.';
    return { data: null, error: msg };
  }
}

// ─── Delete Reminder ───────────────────────────────────────────────────────────

export async function deleteReminder(
  reminderId: string,
): Promise<ApiResult<void>> {
  try {
    const { error } = await supabase
      .from('reminders')
      .delete()
      .eq('id', reminderId);

    if (error) return { data: null, error: error.message };
    return { data: undefined, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo eliminar el recordatorio.';
    return { data: null, error: msg };
  }
}
