import { supabase } from '../lib/supabase';
import { ApiResult, Pet, PetInsert, PetUpdate } from '../types';

// ─── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Upload a pet photo from a local file URI and return the public URL.
 * Uses ArrayBuffer instead of Blob for better React Native new-arch compatibility.
 */
export async function uploadPetPhoto(
  petId: string,
  localUri: string,
): Promise<ApiResult<string>> {
  try {
    const response = await fetch(localUri);
    if (!response.ok) throw new Error(`No se pudo leer el archivo: ${response.status}`);

    const arrayBuffer = await response.arrayBuffer();
    const ext = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
    const contentType = ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
    const path = `${petId}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('pet-photos')
      .upload(path, arrayBuffer, {
        contentType,
        upsert: true,
      });

    if (uploadError) return { data: null, error: uploadError.message };

    const { data: urlData } = supabase.storage
      .from('pet-photos')
      .getPublicUrl(path);

    return { data: urlData.publicUrl, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo subir la foto.';
    return { data: null, error: msg };
  }
}

// ─── Get Pets ──────────────────────────────────────────────────────────────────

export async function getPets(userId: string): Promise<ApiResult<Pet[]>> {
  try {
    const { data, error } = await supabase
      .from('pets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return { data: null, error: error.message };
    return { data: data as Pet[], error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo cargar las mascotas.';
    return { data: null, error: msg };
  }
}

// ─── Get Pet by ID ─────────────────────────────────────────────────────────────

export async function getPetById(petId: string): Promise<ApiResult<Pet>> {
  try {
    const { data, error } = await supabase
      .from('pets')
      .select('*')
      .eq('id', petId)
      .single();

    if (error) return { data: null, error: error.message };
    return { data: data as Pet, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo cargar la mascota.';
    return { data: null, error: msg };
  }
}

// ─── Create Pet ────────────────────────────────────────────────────────────────

export async function createPet(petData: PetInsert): Promise<ApiResult<Pet>> {
  try {
    // Ensure the session is loaded into the client's memory before writing.
    // Without this, Fast Refresh in dev can cause the singleton to lose its
    // in-memory session (the module re-initializes), leading to 401 errors.
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return { data: null, error: 'Sesión expirada. Cerrá sesión y volvé a ingresar.' };
    }

    // Collect all local file:// URIs and strip them from the insert payload.
    // We upload them after getting the pet ID.
    const { photo_url, photo_urls, ...rest } = petData;
    const localUris: string[] = [];

    if (photo_url?.startsWith('file://')) localUris.push(photo_url);
    photo_urls?.forEach((u) => { if (u.startsWith('file://') && !localUris.includes(u)) localUris.push(u); });

    // Insert without any photos first
    const { data: inserted, error: insertError } = await supabase
      .from('pets')
      .insert({
        ...rest,
        photo_url: photo_url?.startsWith('file://') ? null : (photo_url ?? null),
        photo_urls: null,
      })
      .select()
      .single();

    if (insertError) return { data: null, error: insertError.message };
    const pet = inserted as Pet;

    // Upload each local URI and patch the pet row
    if (localUris.length > 0) {
      const uploadedUrls: string[] = [];
      for (const uri of localUris) {
        const { data: url, error: uploadErr } = await uploadPetPhoto(pet.id, uri);
        if (!uploadErr && url) uploadedUrls.push(url);
      }
      if (uploadedUrls.length > 0) {
        const { data: updated } = await supabase
          .from('pets')
          .update({ photo_url: uploadedUrls[0], photo_urls: uploadedUrls })
          .eq('id', pet.id)
          .select()
          .single();
        return { data: (updated as Pet) ?? pet, error: null };
      }
    }

    return { data: pet, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo crear la mascota.';
    return { data: null, error: msg };
  }
}

// ─── Update Pet ────────────────────────────────────────────────────────────────

export async function updatePet(
  petId: string,
  petData: PetUpdate,
): Promise<ApiResult<Pet>> {
  try {
    const localPhotoUri =
      typeof petData.photo_url === 'string' && petData.photo_url.startsWith('file://')
        ? petData.photo_url
        : null;

    let resolvedPhotoUrl = petData.photo_url;

    if (localPhotoUri) {
      const { data: photoUrl, error: photoError } = await uploadPetPhoto(petId, localPhotoUri);
      if (!photoError && photoUrl) {
        resolvedPhotoUrl = photoUrl;
      }
    }

    const { data, error } = await supabase
      .from('pets')
      .update({ ...petData, photo_url: resolvedPhotoUrl, updated_at: new Date().toISOString() })
      .eq('id', petId)
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data: data as Pet, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo actualizar la mascota.';
    return { data: null, error: msg };
  }
}

// ─── Delete Pet ────────────────────────────────────────────────────────────────

export async function deletePet(petId: string): Promise<ApiResult<void>> {
  try {
    const { error } = await supabase.from('pets').delete().eq('id', petId);
    if (error) return { data: null, error: error.message };
    return { data: undefined, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo eliminar la mascota.';
    return { data: null, error: msg };
  }
}
