import { createClient } from '@supabase/supabase-js';
import {
  SEED_BOOKINGS,
  SEED_CATEGORIES,
  SEED_DEPOSITS,
  SEED_DISPUTES,
  SEED_MESSAGES,
  SEED_NOTIFICATIONS,
  SEED_PAYMENTS,
  SEED_PRODUCTS,
  SEED_RETURNS,
  SEED_REVIEWS,
  SEED_USERS,
  SEED_WISHLISTS,
} from '../data/seedData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-public-anon-key')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const STORAGE_KEY = 'rent_and_return_db_inr_v3';

function createInitialDb() {
  return {
    users: SEED_USERS,
    categories: SEED_CATEGORIES,
    products: SEED_PRODUCTS,
    bookings: SEED_BOOKINGS,
    returns: SEED_RETURNS,
    deposits: SEED_DEPOSITS,
    payments: SEED_PAYMENTS,
    reviews: SEED_REVIEWS,
    wishlists: SEED_WISHLISTS,
    notifications: SEED_NOTIFICATIONS,
    messages: SEED_MESSAGES,
    disputes: SEED_DISPUTES,
    activeUserId: 'user-elena',
  };
}

export function readDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialDb();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialDb();
  }
}

export function writeDb(nextDb) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDb));
  } catch (err) {
    console.error('Failed to persist local database state:', err);
  }
  return nextDb;
}

export function resetLocalDb() {
  const fresh = createInitialDb();
  writeDb(fresh);
  return fresh;
}

export async function uploadMarketplaceImage(file, userId = 'guest') {
  if (!file) throw new Error('No image file selected.');

  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage
      .from('marketplace-media')
      .upload(path, file, { cacheControl: '3600', upsert: false });
    if (error) throw error;

    const { data } = supabase.storage.from('marketplace-media').getPublicUrl(path);
    return data.publicUrl;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read uploaded image file.'));
    reader.readAsDataURL(file);
  });
}
