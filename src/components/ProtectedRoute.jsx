import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading, setAuthModalOpen } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#EFE9D5] border-t-[#EAB308]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto my-16 max-w-md rounded-3xl border border-[#EFE9D5] bg-white p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF9C3] text-[#A16207]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-extrabold text-[#1C1917]">Sign in required</h2>
        <p className="mt-2 text-sm text-[#6B6559]">
          Please sign in to manage your rentals, listings, wallet, and account settings.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="rounded-full bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#1C1917] transition hover:bg-[#EAB308]"
          >
            Sign In / Register
          </button>
          <Link
            to="/explore"
            className="rounded-full border border-[#EFE9D5] px-4 py-2.5 text-sm font-bold text-[#1C1917] hover:bg-[#FEFCE8]"
          >
            Browse Gear
          </Link>
        </div>
      </div>
    );
  }

  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="mx-auto my-16 max-w-md rounded-3xl border border-[#EFE9D5] bg-white p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-extrabold text-[#1C1917]">Admin Access Only</h2>
        <p className="mt-2 text-sm text-[#6B6559]">
          Switch to the Jordan Brooks (Admin) demo account or sign in with an administrator profile to access moderation tools.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="rounded-full bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#1C1917] hover:bg-[#EAB308]"
          >
            Switch Account
          </button>
          <Link
            to="/"
            className="rounded-full border border-[#EFE9D5] px-4 py-2.5 text-sm font-bold text-[#1C1917] hover:bg-[#FEFCE8]"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
