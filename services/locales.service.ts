import { supabase } from '../lib/supabase';
import { ApiResult, BusinessCategory, LocalBusiness } from '../types';

// ─── Get Local Businesses ──────────────────────────────────────────────────────

export async function getLocales(
  city?: string,
  category?: BusinessCategory,
): Promise<ApiResult<LocalBusiness[]>> {
  try {
    let query = supabase
      .from('local_businesses')
      .select('*')
      .order('is_promoted', { ascending: false });

    if (city) {
      query = query.ilike('city', city);
    }

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) return { data: null, error: error.message };
    return { data: data as LocalBusiness[], error: null };
  } catch (err) {
    return { data: null, error: 'Failed to fetch local businesses.' };
  }
}

// ─── Get Cities ────────────────────────────────────────────────────────────────

export async function getCities(): Promise<ApiResult<string[]>> {
  try {
    const { data, error } = await supabase
      .from('local_businesses')
      .select('city');

    if (error) return { data: null, error: error.message };

    // Deduplicate and sort cities client-side
    const cities = Array.from(
      new Set((data as { city: string }[]).map((row) => row.city)),
    ).sort();

    return { data: cities, error: null };
  } catch (err) {
    return { data: null, error: 'Failed to fetch cities.' };
  }
}
