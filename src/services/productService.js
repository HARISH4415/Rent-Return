import { datesOverlap, haversineMiles } from '../utils/formatters';
import { isSupabaseConfigured, readDb, supabase, writeDb } from './supabase';

export async function fetchCategories() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('categories').select('*').order('name');
    if (error) throw error;
    return data || [];
  }
  return readDb().categories;
}

export async function fetchProducts(filters = {}) {
  let products = [];
  let categories = [];
  let users = [];
  let bookings = [];

  if (isSupabaseConfigured && supabase) {
    const [prodRes, catRes, userRes, bookRes] = await Promise.all([
      supabase.from('products').select('*').neq('status', 'removed'),
      supabase.from('categories').select('*'),
      supabase.from('profiles').select('*'),
      supabase.from('rental_bookings').select('product_id, start_date, end_date, status'),
    ]);
    if (prodRes.error) throw prodRes.error;
    products = prodRes.data || [];
    categories = catRes.data || [];
    users = userRes.data || [];
    bookings = bookRes.data || [];
  } else {
    const db = readDb();
    products = db.products.filter((p) => p.status !== 'removed');
    categories = db.categories;
    users = db.users;
    bookings = db.bookings;
  }

  const userLat = filters.userLat ?? 30.2672;
  const userLng = filters.userLng ?? -97.7431;

  const enriched = products.map((product) => {
    const owner = users.find((u) => u.id === product.owner_id) || {};
    const category = categories.find((c) => c.id === product.category_id) || {};
    const distanceMiles = haversineMiles(userLat, userLng, product.latitude, product.longitude);
    return {
      ...product,
      owner,
      category,
      distanceMiles,
    };
  });

  let filtered = enriched;

  if (filters.ownerId) {
    filtered = filtered.filter((p) => p.owner_id === filters.ownerId);
  } else if (!filters.includeAllStatuses) {
    filtered = filtered.filter((p) => p.status === 'active' || p.status === 'booked');
  }

  if (filters.query) {
    const q = filters.query.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q)
    );
  }

  if (filters.category && filters.category !== 'all') {
    filtered = filtered.filter(
      (p) => p.category_id === filters.category || p.category?.slug === filters.category
    );
  }

  if (filters.location) {
    const loc = filters.location.toLowerCase();
    filtered = filtered.filter((p) => p.location.toLowerCase().includes(loc));
  }

  if (filters.maxPrice != null && filters.maxPrice !== '') {
    filtered = filtered.filter((p) => Number(p.price_per_day) <= Number(filters.maxPrice));
  }

  if (filters.minPrice != null && filters.minPrice !== '') {
    filtered = filtered.filter((p) => Number(p.price_per_day) >= Number(filters.minPrice));
  }

  if (filters.availableOnly) {
    filtered = filtered.filter((p) => p.status === 'active');
  }

  if (filters.startDate && filters.endDate) {
    filtered = filtered.filter((p) => {
      const hasConflict = bookings.some(
        (b) =>
          b.product_id === p.id &&
          ['pending', 'confirmed', 'active', 'return_pending', 'disputed'].includes(b.status) &&
          datesOverlap(filters.startDate, filters.endDate, b.start_date, b.end_date)
      );
      return !hasConflict;
    });
  }

  const sort = filters.sort || 'popular';
  if (sort === 'price_asc') {
    filtered.sort((a, b) => Number(a.price_per_day) - Number(b.price_per_day));
  } else if (sort === 'price_desc') {
    filtered.sort((a, b) => Number(b.price_per_day) - Number(a.price_per_day));
  } else if (sort === 'newest') {
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  } else if (sort === 'nearest') {
    filtered.sort((a, b) => a.distanceMiles - b.distanceMiles);
  } else {
    filtered.sort((a, b) => (b.rental_count || 0) - (a.rental_count || 0));
  }

  return filtered;
}

export async function fetchProductById(productId) {
  const all = await fetchProducts({ includeAllStatuses: true });
  return all.find((p) => p.id === productId) || null;
}

export async function createProduct(payload) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('products').insert(payload).select().single();
    if (error) throw error;
    return data;
  }

  const db = readDb();
  const newProduct = {
    id: `prod-${Date.now()}`,
    ...payload,
    rating: 5.0,
    review_count: 0,
    rental_count: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  db.products.unshift(newProduct);
  writeDb(db);
  return newProduct;
}

export async function updateProduct(productId, updates) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', productId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const db = readDb();
  const idx = db.products.findIndex((p) => p.id === productId);
  if (idx === -1) throw new Error('Listing not found.');
  db.products[idx] = { ...db.products[idx], ...updates, updated_at: new Date().toISOString() };
  writeDb(db);
  return db.products[idx];
}

export async function deleteProduct(productId) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('products').delete().eq('id', productId);
    if (error) throw error;
    return;
  }

  const db = readDb();
  db.products = db.products.filter((p) => p.id !== productId);
  db.wishlists = db.wishlists.filter((w) => w.product_id !== productId);
  writeDb(db);
}

export async function fetchWishlistIds(userId) {
  if (!userId) return [];
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.from('wishlists').select('product_id').eq('user_id', userId);
    return (data || []).map((w) => w.product_id);
  }
  return readDb()
    .wishlists.filter((w) => w.user_id === userId)
    .map((w) => w.product_id);
}

export async function toggleWishlistItem(userId, productId) {
  if (!userId) throw new Error('Please sign in to save items to your wishlist.');
  if (isSupabaseConfigured && supabase) {
    const { data: existing } = await supabase
      .from('wishlists')
      .select('id')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .maybeSingle();

    if (existing) {
      await supabase.from('wishlists').delete().eq('id', existing.id);
      return false;
    }
    await supabase.from('wishlists').insert({ user_id: userId, product_id: productId });
    return true;
  }

  const db = readDb();
  const idx = db.wishlists.findIndex((w) => w.user_id === userId && w.product_id === productId);
  if (idx >= 0) {
    db.wishlists.splice(idx, 1);
    writeDb(db);
    return false;
  }
  db.wishlists.push({
    id: `wish-${Date.now()}`,
    user_id: userId,
    product_id: productId,
  });
  writeDb(db);
  return true;
}

export async function fetchProductReviews(productId) {
  if (isSupabaseConfigured && supabase) {
    const { data: reviews } = await supabase
      .from('reviews')
      .select('*, reviewer:profiles!reviews_reviewer_id_fkey(id, full_name, avatar_url)')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });
    return reviews || [];
  }

  const db = readDb();
  return db.reviews
    .filter((r) => r.product_id === productId)
    .map((r) => ({
      ...r,
      reviewer: db.users.find((u) => u.id === r.reviewer_id) || { full_name: 'Community Member' },
    }))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function addProductReview({ productId, bookingId, reviewerId, revieweeId, rating, comment }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        product_id: productId,
        booking_id: bookingId || null,
        reviewer_id: reviewerId,
        reviewee_id: revieweeId,
        rating: Number(rating),
        comment,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const db = readDb();
  const newReview = {
    id: `rev-${Date.now()}`,
    product_id: productId,
    booking_id: bookingId || null,
    reviewer_id: reviewerId,
    reviewee_id: revieweeId,
    rating: Number(rating),
    comment,
    created_at: new Date().toISOString(),
  };
  db.reviews.unshift(newReview);

  const prodReviews = db.reviews.filter((r) => r.product_id === productId);
  const avg = prodReviews.reduce((sum, r) => sum + Number(r.rating), 0) / prodReviews.length;
  const pIdx = db.products.findIndex((p) => p.id === productId);
  if (pIdx >= 0) {
    db.products[pIdx].rating = Number(avg.toFixed(2));
    db.products[pIdx].review_count = prodReviews.length;
  }
  writeDb(db);
  return newReview;
}
