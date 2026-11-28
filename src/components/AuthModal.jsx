import { useState } from 'react';
import { Lock, Mail, MapPin, ShieldCheck, Sparkles, User, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../services/supabase';

const DEMO_ACCOUNTS = [
  { id: 'user-elena', name: 'Elena Vance', role: 'Borrower & Lender', badge: 'Verified' },
  { id: 'user-marcus', name: 'Marcus Sterling', role: 'Top Lender', badge: '4.95★' },
  { id: 'user-priya', name: 'Priya Nair', role: 'Audio & E-Bike Host', badge: 'Verified' },
  { id: 'user-admin', name: 'Jordan Brooks', role: 'Platform Admin', badge: 'Admin' },
];

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register, switchDemoUser } = useAuth();
  const [tab, setTab] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: 'elena@rentandreturn.app',
    password: 'password123',
    city: 'Austin, TX',
  });

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (tab === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        if (!form.fullName.trim()) {
          toast.error('Please enter your full name.');
          setSubmitting(false);
          return;
        }
        await register({
          fullName: form.fullName,
          email: form.email,
          password: form.password,
          city: form.city,
        });
      }
    } catch (err) {
      toast.error(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#19152B]/65 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#EAE6F2] bg-white p-7 shadow-float">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#F8F7FC] text-[#77738A] hover:text-[#19152B]"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE9FA] px-3 py-1 text-xs font-bold text-[#5420A8]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Unified Borrower &amp; Lender Account
          </div>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#19152B]">
            {tab === 'login' ? 'Welcome back' : 'Join Rent & Return'}
          </h2>
          <p className="mt-1 text-sm text-[#77738A]">
            {tab === 'login'
              ? 'Access rentals, listings, payouts, and messages.'
              : 'Borrow nearby gear or earn money listing unused items.'}
          </p>
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-2xl bg-[#F8F7FC] p-1">
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              tab === 'login' ? 'bg-white text-[#5420A8] shadow-sm' : 'text-[#77738A]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              tab === 'register' ? 'bg-white text-[#5420A8] shadow-sm' : 'text-[#77738A]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#19152B]">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3 h-4 w-4 text-[#77738A]" />
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Alex Rivera"
                  className="w-full rounded-2xl border border-[#EAE6F2] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#5420A8]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-[#19152B]">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#77738A]" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-[#EAE6F2] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#5420A8]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#19152B]">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#77738A]" />
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-[#EAE6F2] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#5420A8]"
              />
            </div>
          </div>

          {tab === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#19152B]">Neighborhood / City</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-[#77738A]" />
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Austin, TX"
                  className="w-full rounded-2xl border border-[#EAE6F2] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#5420A8]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-[#5420A8] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#43188A] disabled:opacity-60"
          >
            {submitting ? 'Please wait...' : tab === 'login' ? 'Sign In' : 'Create Free Account'}
          </button>
        </form>

        {!isSupabaseConfigured && (
          <div className="mt-5 border-t border-[#EAE6F2] pt-4">
            <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#77738A]">
              <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
              Instant Demo Profiles
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => switchDemoUser(acc.id)}
                  className="rounded-2xl border border-[#EAE6F2] bg-[#F8F7FC] p-2.5 text-left transition hover:border-[#7C3AED] hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="truncate text-xs font-extrabold text-[#19152B]">{acc.name}</p>
                    <span className="rounded-full bg-[#EFE9FA] px-1.5 py-0.5 text-[9px] font-bold text-[#5420A8]">
                      {acc.badge}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#77738A]">{acc.role}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
