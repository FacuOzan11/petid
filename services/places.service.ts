import { supabase } from '../lib/supabase';
import { ApiResult, Place, PlaceInsert, ServiceType } from '../types';

// ─── Upload Place Photos ────────────────────────────────────────────────────────

export async function uploadPlacePhotos(
  placeId: string,
  localUris: string[],
): Promise<string[]> {
  const urls: string[] = [];

  for (const localUri of localUris) {
    try {
      const response = await fetch(localUri);
      const arrayBuffer = await response.arrayBuffer();
      const ext = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
      const contentType = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
      const path = `places/${placeId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

      const { error } = await supabase.storage
        .from('pet-photos')
        .upload(path, arrayBuffer, { contentType, upsert: true });

      if (!error) {
        const { data: urlData } = supabase.storage.from('pet-photos').getPublicUrl(path);
        urls.push(urlData.publicUrl);
      }
    } catch {
      // Skip failed uploads silently
    }
  }

  return urls;
}

// ─── Get Places ────────────────────────────────────────────────────────────────

export async function getPlaces(
  city?: string,
  serviceType?: ServiceType,
): Promise<ApiResult<Place[]>> {
  try {
    let query = supabase
      .from('places')
      .select('*')
      .order('rating', { ascending: false })
      .order('created_at', { ascending: false });

    if (city) query = query.ilike('city', city);
    if (serviceType) query = query.eq('service_type', serviceType);

    const { data, error } = await query;
    if (error) return { data: null, error: error.message };
    return { data: data as Place[], error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo cargar los lugares.';
    return { data: null, error: msg };
  }
}

// ─── Get Place Cities ──────────────────────────────────────────────────────────

export async function getPlaceCities(): Promise<ApiResult<string[]>> {
  try {
    const { data, error } = await supabase.from('places').select('city');
    if (error) return { data: null, error: error.message };
    const cities = Array.from(new Set((data as { city: string }[]).map((r) => r.city))).sort();
    return { data: cities, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo cargar las ciudades.';
    return { data: null, error: msg };
  }
}

// ─── Create Place ──────────────────────────────────────────────────────────────

export async function createPlace(
  placeData: PlaceInsert,
  photoUris: string[] = [],
): Promise<ApiResult<Place>> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return { data: null, error: 'Sesión expirada. Cerrá sesión y volvé a ingresar.' };
    }

    // Insert without photos first
    const { data: inserted, error: insertError } = await supabase
      .from('places')
      .insert({ ...placeData, photo_urls: null })
      .select()
      .single();

    if (insertError) return { data: null, error: insertError.message };

    const place = inserted as Place;

    if (photoUris.length > 0) {
      const uploadedUrls = await uploadPlacePhotos(place.id, photoUris);
      if (uploadedUrls.length > 0) {
        const { data: updated } = await supabase
          .from('places')
          .update({ photo_urls: uploadedUrls })
          .eq('id', place.id)
          .select()
          .single();
        return { data: (updated as Place) ?? place, error: null };
      }
    }

    return { data: place, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo crear el lugar.';
    return { data: null, error: msg };
  }
}
