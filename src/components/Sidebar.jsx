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
        <div className="overflow-hidden rounded-3xl border border-[#EFE9D5] bg-white p-5 shadow-card">
          {user && (
            <div className="mb-4 flex items-center gap-3.5 border-b border-[#EFE9D5] pb-4">
              <img
                src={
                  user.avatar_url ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=FACC15&color=1C1917`
                }
                alt={user.full_name}
                className="h-12 w-12 rounded-2xl object-cover ring-2 ring-[#FEF9C3]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-extrabold text-[#1C1917]">
                    {user.full_name}
                  </p>
                  {user.identity_verified && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16A36A]" />
                  )}
                </div>
                <p className="truncate text-xs text-[#6B6559]">{user.city}</p>
              </div>
            </div>
          )}

          {/* Mode Segmented Pill */}
          <div className="mb-4 grid grid-cols-2 rounded-2xl bg-[#FEFCE8] p-1">
            <button
              onClick={() => handleModeSwitch('borrower')}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                activeMode === 'borrower'
                  ? 'bg-[#FACC15] text-[#1C1917] shadow-sm'
                  : 'text-[#6B6559] hover:text-[#1C1917]'
              }`}
            >
              Borrower
            </button>
            <button
              onClick={() => handleModeSwitch('lender')}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                activeMode === 'lender'
                  ? 'bg-[#FACC15] text-[#1C1917] shadow-sm'
                  : 'text-[#6B6559] hover:text-[#1C1917]'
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
                    `flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${
                      isActive
                        ? 'bg-[#FEF9C3] text-[#1C1917] ring-1 ring-[#FACC15]'
                        : 'text-[#6B6559] hover:bg-[#FEFCE8] hover:text-[#1C1917]'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-[#CA8A04]" />
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>

          {user && (
            <div className="mt-5 rounded-2xl border border-[#FDE047] bg-[#FEF9C3] p-4 text-[#1C1917]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#A16207]">
                  {isLender ? 'Lender Wallet Balance' : 'Escrow Wallet'}
                </span>
                <ShieldCheck className="h-4 w-4 text-[#16A36A]" />
              </div>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {formatCurrency(user.wallet_balance || 0)}
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#6B6559]">
                {isLender ? 'Available for payout withdrawal' : 'Escrow-protected deposits & refunds'}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
