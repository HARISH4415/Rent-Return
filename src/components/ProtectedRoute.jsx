import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading, setAuthModalOpen } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#EAE6F2] border-t-[#5420A8]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto my-16 max-w-md rounded-2xl border border-[#EAE6F2] bg-white p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFE9FA] text-[#5420A8]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-[#19152B]">Sign in required</h2>
        <p className="mt-2 text-sm text-[#77738A]">
          Please sign in to manage your rentals, listings, wallet, and account settings.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="rounded-xl bg-[#5420A8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#44188C]"
          >
            Sign In / Register
          </button>
          <Link
            to="/explore"
            className="rounded-xl border border-[#EAE6F2] px-4 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]"
          >
            Browse Gear
          </Link>
        </div>
      </div>
    );
  }

  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="mx-auto my-16 max-w-md rounded-2xl border border-[#EAE6F2] bg-white p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-[#19152B]">Admin Access Only</h2>
        <p className="mt-2 text-sm text-[#77738A]">
          Switch to the Jordan Brooks (Admin) demo account or sign in with an administrator profile to access moderation tools.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="rounded-xl bg-[#5420A8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#44188C]"
          >
            Switch Account
          </button>
          <Link
            to="/"
            className="rounded-xl border border-[#EAE6F2] px-4 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
