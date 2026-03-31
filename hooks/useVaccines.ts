import { useCallback, useEffect, useState } from 'react';

import {
  addVaccine as addVaccineService,
  deleteVaccine as deleteVaccineService,
  getPetVaccines,
  getVaccineCatalog,
} from '../services/vaccines.service';
import { PetVaccine, PetVaccineInsert, Species, VaccineCatalog } from '../types';

// ─── Hook ──────────────────────────────────────────────────────────────────────

interface UseVaccinesReturn {
  vaccines: PetVaccine[];
  catalog: VaccineCatalog[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addVaccine: (data: PetVaccineInsert) => Promise<PetVaccine | null>;
  deleteVaccine: (vaccineId: string) => Promise<boolean>;
  fetchCatalog: (species: Species) => Promise<void>;
}

export function useVaccines(petId?: string): UseVaccinesReturn {
  const [vaccines, setVaccines] = useState<PetVaccine[]>([]);
  const [catalog, setCatalog] = useState<VaccineCatalog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ─── Fetch vaccines ───────────────────────────────────────────────────────────

  const refresh = useCallback(async () => {
    if (!petId) {
      setVaccines([]);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await getPetVaccines(petId);

    if (fetchError) {
      setError(fetchError);
    } else {
      setVaccines(data ?? []);
    }

    setLoading(false);
  }, [petId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // ─── Fetch catalog ────────────────────────────────────────────────────────────

  const fetchCatalog = useCallback(async (species: Species): Promise<void> => {
    const { data, error: catalogError } = await getVaccineCatalog(species);

    if (catalogError) {
      setError(catalogError);
    } else {
      setCatalog(data ?? []);
    }
  }, []);

  // ─── Add vaccine ──────────────────────────────────────────────────────────────

  const addVaccine = useCallback(
    async (data: PetVaccineInsert): Promise<PetVaccine | null> => {
      const { data: newVaccine, error: addError } =
        await addVaccineService(data);

      if (addError) {
        setError(addError);
        return null;
      }

      if (newVaccine) {
        setVaccines((prev) => [newVaccine, ...prev]);
      }

      return newVaccine;
    },
    [],
  );

  // ─── Delete vaccine ───────────────────────────────────────────────────────────

  const deleteVaccine = useCallback(
    async (vaccineId: string): Promise<boolean> => {
      const { error: deleteError } = await deleteVaccineService(vaccineId);

      if (deleteError) {
        setError(deleteError);
        return false;
      }

      setVaccines((prev) => prev.filter((v) => v.id !== vaccineId));
      return true;
    },
    [],
  );

  return {
    vaccines,
    catalog,
    loading,
    error,
    refresh,
    addVaccine,
    deleteVaccine,
    fetchCatalog,
  };
}
