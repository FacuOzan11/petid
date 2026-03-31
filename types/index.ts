// ─── Domain types for PetID ────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

// ─── Pets ──────────────────────────────────────────────────────────────────────

export type Species = 'dog' | 'cat' | 'other';
export type PetStatus = 'safe' | 'missing';
export type AnimalType = 'dog' | 'cat' | 'bird' | 'rabbit' | 'turtle' | 'hamster' | 'fish' | 'other';
export type PetSex = 'male' | 'female';

export interface Pet {
  id: string;
  user_id: string;
  name: string;
  species: Species;
  animal_type?: AnimalType | null;
  breed?: string | null;
  birthdate?: string | null;
  sex?: PetSex | null;
  weight?: number | null;
  color_description?: string | null;
  estimated_age?: string | null;
  diseases?: string | null;
  medication?: string | null;
  photo_url?: string | null;
  photo_urls?: string[] | null;
  status: PetStatus;
  created_at: string;
  updated_at: string;
}

export type PetInsert = Omit<Pet, 'id' | 'created_at' | 'updated_at'>;
export type PetUpdate = Partial<Omit<Pet, 'id' | 'user_id' | 'created_at'>>;

// ─── Vaccines ──────────────────────────────────────────────────────────────────

export interface VaccineCatalog {
  id: string;
  species: Species;
  vaccine_name: string;
  recommended_interval_months?: number | null;
}

export interface PetVaccine {
  id: string;
  pet_id: string;
  vaccine_id?: string | null;
  vaccine_name: string;
  application_date: string;
  city?: string | null;
  veterinarian?: string | null;
  next_due_date?: string | null;
  notes?: string | null;
  created_at: string;
  vaccines_catalog?: VaccineCatalog | null;
}

export type PetVaccineInsert = Omit<PetVaccine, 'id' | 'created_at' | 'vaccines_catalog'>;

// ─── Reminders ─────────────────────────────────────────────────────────────────

export interface Reminder {
  id: string;
  user_id: string;
  pet_id?: string | null;
  title: string;
  due_date?: string | null;
  completed: boolean;
  created_at: string;
  pets?: Pick<Pet, 'id' | 'name' | 'species'> | null;
}

export type ReminderInsert = Omit<Reminder, 'id' | 'created_at' | 'pets'>;
export type ReminderUpdate = Partial<Omit<Reminder, 'id' | 'user_id' | 'created_at'>>;

// ─── Local Businesses (legacy) ─────────────────────────────────────────────────

export type BusinessCategory = 'veterinaria' | 'hotel' | 'paseador' | 'petshop';

export interface LocalBusiness {
  id: string;
  name: string;
  city: string;
  category: BusinessCategory;
  address?: string | null;
  phone?: string | null;
  description?: string | null;
  banner_url?: string | null;
  is_promoted: boolean;
  created_at: string;
}

// ─── Places ────────────────────────────────────────────────────────────────────

export type ServiceType = 'veterinaria' | 'paseador' | 'hotel_canino' | 'pet_shop';

export interface Place {
  id: string;
  user_id?: string | null;
  service_type: ServiceType;
  name: string;
  address?: string | null;
  city: string;
  phone?: string | null;
  instagram?: string | null;
  description?: string | null;
  price_range?: string | null;
  rating: number;
  review_count: number;
  photo_urls?: string[] | null;
  created_at: string;
}

export type PlaceInsert = Omit<Place, 'id' | 'created_at' | 'rating' | 'review_count'>;

// ─── Notifications ─────────────────────────────────────────────────────────────

export interface PushToken {
  id: string;
  user_id: string;
  token: string;
  platform: 'ios' | 'android';
  created_at: string;
}

// ─── API response helpers ──────────────────────────────────────────────────────

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}
