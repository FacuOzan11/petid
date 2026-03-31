import { supabase } from '../lib/supabase';
import {
  ApiResult,
  PetVaccine,
  PetVaccineInsert,
  Species,
  VaccineCatalog,
} from '../types';

// ─── Get Vaccine Catalog ───────────────────────────────────────────────────────

export async function getVaccineCatalog(
  species: Species,
): Promise<ApiResult<VaccineCatalog[]>> {
  try {
    const { data, error } = await supabase
      .from('vaccines_catalog')
      .select('*')
      .eq('species', species)
      .order('vaccine_name', { ascending: true });

    if (error) return { data: null, error: error.message };
    return { data: data as VaccineCatalog[], error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo cargar el catálogo de vacunas.';
    return { data: null, error: msg };
  }
}

// ─── Get Pet Vaccines ──────────────────────────────────────────────────────────

export async function getPetVaccines(
  petId: string,
): Promise<ApiResult<PetVaccine[]>> {
  try {
    const { data, error } = await supabase
      .from('pet_vaccines')
      .select(
        `
        *,
        vaccines_catalog (
          id,
          species,
          vaccine_name,
          recommended_interval_months
        )
        `,
      )
      .eq('pet_id', petId)
      .order('application_date', { ascending: false });

    if (error) return { data: null, error: error.message };
    return { data: data as PetVaccine[], error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo cargar las vacunas.';
    return { data: null, error: msg };
  }
}

// ─── Add Vaccine ───────────────────────────────────────────────────────────────

export async function addVaccine(
  vaccineData: PetVaccineInsert,
): Promise<ApiResult<PetVaccine>> {
  try {
    const { data, error } = await supabase
      .from('pet_vaccines')
      .insert(vaccineData)
      .select(
        `
        *,
        vaccines_catalog (
          id,
          species,
          vaccine_name,
          recommended_interval_months
        )
        `,
      )
      .single();

    if (error) return { data: null, error: error.message };
    return { data: data as PetVaccine, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo registrar la vacuna.';
    return { data: null, error: msg };
  }
}

// ─── Delete Vaccine ────────────────────────────────────────────────────────────

export async function deleteVaccine(
  vaccineId: string,
): Promise<ApiResult<void>> {
  try {
    const { error } = await supabase
      .from('pet_vaccines')
      .delete()
      .eq('id', vaccineId);

    if (error) return { data: null, error: error.message };
    return { data: undefined, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo eliminar la vacuna.';
    return { data: null, error: msg };
  }
}
