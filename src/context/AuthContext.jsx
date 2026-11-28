import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  getCurrentUser,
  registerUser,
  signInWithEmail,
  signOutUser,
  switchDemoAccount,
  updateUserProfile,
} from '../services/authService';
import { fetchNotifications, markNotificationsRead } from '../services/bookingService';
import { fetchWishlistIds, toggleWishlistItem } from '../services/productService';
import { isSupabaseConfigured, supabase } from '../services/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMode, setActiveMode] = useState(() => localStorage.getItem('rr_mode') || 'borrower');
  const [wishlistIds, setWishlistIds] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const loadUserExtras = useCallback(async (profile) => {
    if (!profile) {
      setWishlistIds([]);
      setNotifications([]);
      return;
    }
    try {
      const [wIds, notifs] = await Promise.all([
        fetchWishlistIds(profile.id),
        fetchNotifications(profile.id),
      ]);
      setWishlistIds(wIds);
      setNotifications(notifs);
    } catch (err) {
      console.error('Error loading user extras:', err);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const profile = await getCurrentUser();
      setUser(profile);
      await loadUserExtras(profile);
    } catch (err) {
      console.error('Auth refresh failed:', err);
    } finally {
      setLoading(false);
    }
  }, [loadUserExtras]);

  useEffect(() => {
    refreshUser();

    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange(() => {
        refreshUser();
      });
      return () => listener?.subscription?.unsubscribe();
    }
  }, [refreshUser]);

  const setRoleMode = (mode) => {
    setActiveMode(mode);
    localStorage.setItem('rr_mode', mode);
  };

  const login = async (credentials) => {
    const profile = await signInWithEmail(credentials);
    setUser(profile);
    await loadUserExtras(profile);
    setAuthModalOpen(false);
    toast.success(`Welcome back, ${profile.full_name.split(' ')[0]}!`);
    return profile;
  };

  const register = async (payload) => {
    const profile = await registerUser(payload);
    setUser(profile);
    await loadUserExtras(profile);
    setAuthModalOpen(false);
    toast.success('Account created! You can now borrow and lend.');
    return profile;
  };

  const logout = async () => {
    await signOutUser();
    setUser(null);
    setWishlistIds([]);
    setNotifications([]);
    toast.success('Signed out.');
  };

  const switchDemoUser = async (userId) => {
    const profile = await switchDemoAccount(userId);
    setUser(profile);
    await loadUserExtras(profile);
    setAuthModalOpen(false);
    toast.success(`Switched to ${profile.full_name}`);
    return profile;
  };

  const updateProfile = async (updates) => {
    if (!user) return;
    const updated = await updateUserProfile(user.id, updates);
    setUser(updated);
    return updated;
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      setAuthModalOpen(true);
      toast.error('Sign in to save items to your wishlist.');
      return;
    }
    const added = await toggleWishlistItem(user.id, productId);
    setWishlistIds((prev) =>
      added ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
    );
    toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
  };

  const markAllNotificationsRead = async () => {
    if (!user) return;
    await markNotificationsRead(user.id);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        activeMode,
        setRoleMode,
        wishlistIds,
        notifications,
        unreadCount,
        authModalOpen,
        setAuthModalOpen,
        login,
        register,
        logout,
        switchDemoUser,
        updateProfile,
        toggleWishlist,
        markAllNotificationsRead,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
