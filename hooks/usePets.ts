import { useCallback, useEffect, useState } from 'react';

import {
  createPet as createPetService,
  deletePet as deletePetService,
  getPets,
  updatePet as updatePetService,
} from '../services/pets.service';
import { Pet, PetInsert, PetUpdate } from '../types';

// ─── Hook ──────────────────────────────────────────────────────────────────────

interface UsePetsReturn {
  pets: Pet[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createPet: (data: PetInsert) => Promise<Pet | null>;
  updatePet: (petId: string, data: PetUpdate) => Promise<Pet | null>;
  deletePet: (petId: string) => Promise<boolean>;
}

export function usePets(userId?: string): UsePetsReturn {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setPets([]);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await getPets(userId);

    if (fetchError) {
      setError(fetchError);
    } else {
      setPets(data ?? []);
    }

    setLoading(false);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // ─── Create ──────────────────────────────────────────────────────────────────

  const createPet = useCallback(
    async (data: PetInsert): Promise<Pet | null> => {
      const { data: newPet, error: createError } = await createPetService(data);

      if (createError) {
        setError(createError);
        return null;
      }

      if (newPet) {
        setPets((prev) => [newPet, ...prev]);
      }

      return newPet;
    },
    [],
  );

  // ─── Update ──────────────────────────────────────────────────────────────────

  const updatePet = useCallback(
    async (petId: string, data: PetUpdate): Promise<Pet | null> => {
      const { data: updatedPet, error: updateError } = await updatePetService(
        petId,
        data,
      );

      if (updateError) {
        setError(updateError);
        return null;
      }

      if (updatedPet) {
        setPets((prev) =>
          prev.map((p) => (p.id === petId ? updatedPet : p)),
        );
      }

      return updatedPet;
    },
    [],
  );

  // ─── Delete ──────────────────────────────────────────────────────────────────

  const deletePet = useCallback(async (petId: string): Promise<boolean> => {
    const { error: deleteError } = await deletePetService(petId);

    if (deleteError) {
      setError(deleteError);
      return false;
    }

    setPets((prev) => prev.filter((p) => p.id !== petId));
    return true;
  }, []);

  return { pets, loading, error, refresh, createPet, updatePet, deletePet };
}
