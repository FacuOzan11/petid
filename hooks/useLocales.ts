import { useCallback, useEffect, useState } from 'react';

import {
  getCities,
  getLocales,
} from '../services/locales.service';
import { BusinessCategory, LocalBusiness } from '../types';

// ─── Hook ──────────────────────────────────────────────────────────────────────

interface UseLocalesReturn {
  locales: LocalBusiness[];
  cities: string[];
  loading: boolean;
  error: string | null;
  activeCity: string | null;
  activeCategory: BusinessCategory | null;
  refresh: () => Promise<void>;
  filterByCity: (city: string | null) => void;
  filterByCategory: (category: BusinessCategory | null) => void;
}

export function useLocales(): UseLocalesReturn {
  const [locales, setLocales] = useState<LocalBusiness[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCity, setActiveCity] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] =
    useState<BusinessCategory | null>(null);

  // ─── Fetch businesses ─────────────────────────────────────────────────────────

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await getLocales(
      activeCity ?? undefined,
      activeCategory ?? undefined,
    );

    if (fetchError) {
      setError(fetchError);
    } else {
      setLocales(data ?? []);
    }

    setLoading(false);
  }, [activeCity, activeCategory]);

  // ─── Fetch cities (once on mount) ─────────────────────────────────────────────

  useEffect(() => {
    getCities().then(({ data, error: citiesError }) => {
      if (!citiesError && data) {
        setCities(data);
      }
    });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // ─── Filter by city ───────────────────────────────────────────────────────────

  const filterByCity = useCallback((city: string | null) => {
    setActiveCity(city);
  }, []);

  // ─── Filter by category ───────────────────────────────────────────────────────

  const filterByCategory = useCallback(
    (category: BusinessCategory | null) => {
      setActiveCategory(category);
    },
    [],
  );

  return {
    locales,
    cities,
    loading,
    error,
    activeCity,
    activeCategory,
    refresh,
    filterByCity,
    filterByCategory,
  };
}
