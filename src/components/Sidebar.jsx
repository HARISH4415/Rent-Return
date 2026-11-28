import {
  CheckCircle2,
  LayoutGrid,
  Package,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  UserCircle,
  Wallet,
} from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/formatters';

export default function Sidebar() {
  const { user, activeMode, setRoleMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLender = activeMode === 'lender';

  const handleModeSwitch = (mode) => {
    setRoleMode(mode);
    if (mode === 'borrower' && ['/my-listings', '/list-item'].includes(location.pathname)) {
      navigate('/my-rentals');
    } else if (mode === 'lender' && location.pathname === '/my-rentals') {
      navigate('/my-listings');
    }
  };

  const links = isLender
    ? [
        { to: '/my-listings', label: 'My Listings', icon: LayoutGrid },
        { to: '/list-item', label: 'List an Item', icon: PlusCircle },
        { to: '/returns', label: 'Return Inspections', icon: RotateCcw },
        { to: '/wallet', label: 'Wallet & Payouts', icon: Wallet },
        { to: '/profile', label: 'Profile & Trust', icon: UserCircle },
      ]
    : [
        { to: '/my-rentals', label: 'My Rentals', icon: Package },
        { to: '/returns', label: 'My Returns', icon: RotateCcw },
        { to: '/wallet', label: 'Payments & Deposits', icon: Wallet },
        { to: '/profile', label: 'Profile & Trust', icon: UserCircle },
      ];

  return (
    <aside className="w-full shrink-0 lg:w-72">
      <div className="sticky top-24 space-y-4">
        <div className="overflow-hidden rounded-3xl border border-[#EAE6F2] bg-white p-5 shadow-card">
          {user && (
            <div className="mb-4 flex items-center gap-3.5 border-b border-[#EAE6F2] pb-4">
              <img
                src={
                  user.avatar_url ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=5420A8&color=fff`
                }
                alt={user.full_name}
                className="h-12 w-12 rounded-2xl object-cover ring-2 ring-[#EFE9FA]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-extrabold text-[#19152B]">
                    {user.full_name}
                  </p>
                  {user.identity_verified && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16A36A]" />
                  )}
                </div>
                <p className="truncate text-xs text-[#77738A]">{user.city}</p>
              </div>
            </div>
          )}

          {/* Mode Segmented Pill */}
          <div className="mb-4 grid grid-cols-2 rounded-2xl bg-[#F8F7FC] p-1">
            <button
              onClick={() => handleModeSwitch('borrower')}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                activeMode === 'borrower'
                  ? 'bg-[#5420A8] text-white shadow-sm'
                  : 'text-[#77738A] hover:text-[#19152B]'
              }`}
            >
              Borrower
            </button>
            <button
              onClick={() => handleModeSwitch('lender')}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                activeMode === 'lender'
                  ? 'bg-[#5420A8] text-white shadow-sm'
                  : 'text-[#77738A] hover:text-[#19152B]'
              }`}
            >
              Lender
            </button>
          </div>

          <nav className="space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-[#EFE9FA] text-[#5420A8]'
                        : 'text-[#77738A] hover:bg-[#F8F7FC] hover:text-[#19152B]'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>

          {user && (
            <div className="mt-5 rounded-2xl bg-[#19152B] p-4 text-white">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-violet-300">
                  {isLender ? 'Lender Wallet Balance' : 'Escrow Wallet'}
                </span>
                <ShieldCheck className="h-4 w-4 text-[#16A36A]" />
              </div>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {formatCurrency(user.wallet_balance || 0)}
              </p>
              <p className="mt-1 text-[11px] text-slate-300">
                {isLender ? 'Available for payout withdrawal' : 'Escrow-protected deposits & refunds'}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
