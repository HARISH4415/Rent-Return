import { isSupabaseConfigured, readDb, supabase, writeDb } from './supabase';

export async function getCurrentUser() {
  if (isSupabaseConfigured && supabase) {
    const { data: sessionData } = await supabase.auth.getSession();
    const authUser = sessionData?.session?.user;
    if (!authUser) return null;
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();
    return profile || null;
  }

  const db = readDb();
  if (!db.activeUserId) return null;
  return db.users.find((u) => u.id === db.activeUserId) || null;
}

export async function signInWithEmail({ email, password }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();
    return profile;
  }

  const db = readDb();
  const normalized = email.trim().toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) {
    throw new Error('No account found with that email. Try elena@rentandreturn.app or create a new account.');
  }
  if (user.is_suspended) {
    throw new Error('This account has been suspended by moderation.');
  }
  db.activeUserId = user.id;
  writeDb(db);
  return user;
}

export async function registerUser({ fullName, email, password, city = 'Austin, TX' }) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    if (data.user) {
      await supabase.from('profiles').update({ city, full_name: fullName }).eq('id', data.user.id);
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      return profile;
    }
    return null;
  }

  const db = readDb();
  const normalized = email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('An account with this email already exists.');
  }

  const newUser = {
    id: `user-${Date.now()}`,
    full_name: fullName.trim(),
    email: normalized,
    phone: '',
    avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=FACC15&color=1C1917`,
    bio: 'New Rent & Return community member.',
    city,
    latitude: 30.2672,
    longitude: -97.7431,
    role: 'member',
    email_verified: true,
    phone_verified: false,
    identity_verified: false,
    rating: 5.0,
    total_reviews: 0,
    wallet_balance: 0,
    is_suspended: false,
    saved_addresses: [],
    payment_methods: [],
    notification_prefs: { bookingUpdates: true, messages: true, promotions: false },
    created_at: new Date().toISOString(),
  };

  db.users.push(newUser);
  db.activeUserId = newUser.id;
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    user_id: newUser.id,
    title: 'Welcome to Rent & Return',
    message: 'Your single account lets you both borrow nearby items and earn money as a lender.',
    type: 'system',
    is_read: false,
    link: '/explore',
    created_at: new Date().toISOString(),
  });
  writeDb(db);
  return newUser;
}

export async function signOutUser() {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  const db = readDb();
  db.activeUserId = null;
  writeDb(db);
}

export async function switchDemoAccount(userId) {
  if (isSupabaseConfigured && supabase) {
    throw new Error('Demo account switching is only available in local preview mode.');
  }
  const db = readDb();
  const target = db.users.find((u) => u.id === userId);
  if (!target) throw new Error('Demo account not found.');
  db.activeUserId = target.id;
  writeDb(db);
  return target;
}

export async function updateUserProfile(userId, updates) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const db = readDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error('User profile not found.');
  db.users[idx] = { ...db.users[idx], ...updates, updated_at: new Date().toISOString() };
  writeDb(db);
  return db.users[idx];
}

export async function listAllProfiles() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  return readDb().users;
}

export async function getProfileById(userId) {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    return data || null;
  }
  return readDb().users.find((u) => u.id === userId) || null;
}
