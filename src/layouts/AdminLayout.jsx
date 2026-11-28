import { ArrowLeft, Repeat, Shield } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#0B0816] text-slate-100">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#120E24]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#7C3AED] text-white">
              <Repeat className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-extrabold text-white">Rent &amp; Return</span>
              <span className="ml-2.5 rounded-full border border-violet-400/25 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-bold text-violet-300">
                Admin Command
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-semibold sm:flex">
                <Shield className="h-3.5 w-3.5 text-emerald-400" />
                <span>{user.full_name}</span>
              </div>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Marketplace
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
        <Outlet />
      </main>
      <AuthModal />
    </div>
  );
}
