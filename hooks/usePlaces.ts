import { useCallback, useEffect, useState } from 'react';
import { getPlaces, getPlaceCities, createPlace } from '../services/places.service';
import { Place, PlaceInsert, ServiceType } from '../types';

interface UsePlacesReturn {
  places: Place[];
  cities: string[];
  loading: boolean;
  error: string | null;
  activeCity: string | null;
  activeType: ServiceType | null;
  refresh: () => Promise<void>;
  filterByCity: (city: string | null) => void;
  filterByType: (type: ServiceType | null) => void;
  addPlace: (data: PlaceInsert, photoUris?: string[]) => Promise<Place | null>;
}

export function usePlaces(): UsePlacesReturn {
  const [places, setPlaces] = useState<Place[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCity, setActiveCity] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<ServiceType | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: fetchError } = await getPlaces(
      activeCity ?? undefined,
      activeType ?? undefined,
    );
    if (fetchError) setError(fetchError);
    else setPlaces(data ?? []);
    setLoading(false);
  }, [activeCity, activeType]);

  useEffect(() => {
    getPlaceCities().then(({ data }) => {
      if (data) setCities(data);
    });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const filterByCity = useCallback((city: string | null) => setActiveCity(city), []);
  const filterByType = useCallback((type: ServiceType | null) => setActiveType(type), []);

  const addPlace = useCallback(
    async (data: PlaceInsert, photoUris: string[] = []): Promise<Place | null> => {
      const { data: place, error: createError } = await createPlace(data, photoUris);
      if (createError) { setError(createError); return null; }
      if (place) setPlaces((prev) => [place, ...prev]);
      return place;
    },
    [],
  );

  return { places, cities, loading, error, activeCity, activeType, refresh, filterByCity, filterByType, addPlace };
}
