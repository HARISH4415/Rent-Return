import { useState } from 'react';
import {
  Bell,
  ChevronDown,
  Compass,
  Heart,
  Home,
  LogOut,
  Menu,
  PackageCheck,
  PlusCircle,
  Shield,
  Sparkles,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo_new.png';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function Navbar() {
  const {
    user,
    activeMode,
    setRoleMode,
    wishlistIds,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    setAuthModalOpen,
    logout,
  } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isBorrower = !user || activeMode === 'borrower';
  const isLender = user && activeMode === 'lender';

  const handleModeToggle = (mode) => {
    setRoleMode(mode);
    if (mode === 'borrower' && ['/my-listings', '/list-item'].includes(location.pathname)) {
      navigate('/my-rentals');
    } else if (
      mode === 'lender' &&
      ['/my-rentals', '/explore'].includes(location.pathname)
    ) {
      navigate('/my-listings');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-bold transition-all ${
      isActive
        ? 'bg-[#FEF9C3] text-[#1C1917] ring-1 ring-[#FACC15]'
        : 'text-[#6B6559] hover:bg-[#FEFCE8] hover:text-[#1C1917]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#EFE9D5] bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Brand + Primary Nav */}
        <div className="flex items-center gap-6 md:gap-12 lg:gap-16">
          <Link to="/" className="group flex shrink-0 items-center">
            <img
              src={logoImg}
              alt="Rent & Return — Borrow First, Buy Later"
              className="h-10 w-auto object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-[1.02] sm:h-12"
            />
          </Link>

          <nav className="hidden items-center gap-1.5 md:ml-4 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              <Home className="h-3.5 w-3.5" />
              Home
            </NavLink>
            {isBorrower && (
              <NavLink to="/explore" className={navLinkClass}>
                <Compass className="h-3.5 w-3.5" />
                Explore
              </NavLink>
            )}
            {(!user || isLender) && (
              <NavLink to="/list-item" className={navLinkClass}>
                <PlusCircle className="h-3.5 w-3.5" />
                List Item
              </NavLink>
            )}
            {user && isBorrower && (
              <NavLink to="/my-rentals" className={navLinkClass}>
                My Rentals
              </NavLink>
            )}
            {user && isLender && (
              <NavLink to="/my-listings" className={navLinkClass}>
                My Listings
              </NavLink>
            )}
            {user && (
              <>
                <NavLink to="/returns" className={navLinkClass}>
                  Returns
                </NavLink>
                <NavLink to="/wallet" className={navLinkClass}>
                  Wallet
                </NavLink>
              </>
            )}
            {user?.role === 'admin' && (
              <NavLink
                to="/admin"
                className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-3 py-1.5 text-xs font-bold text-[#FACC15] transition hover:bg-[#EAB308] hover:text-[#1C1917]"
              >
                <Shield className="h-3.5 w-3.5" />
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {user && (
            <div className="hidden items-center rounded-full border border-[#EFE9D5] bg-[#FEFCE8] p-1 lg:flex">
              <button
                onClick={() => handleModeToggle('borrower')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                  activeMode === 'borrower'
                    ? 'bg-[#FACC15] text-[#1C1917] shadow-sm'
                    : 'text-[#6B6559] hover:text-[#1C1917]'
                }`}
              >
                Borrower
              </button>
              <button
                onClick={() => handleModeToggle('lender')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                  activeMode === 'lender'
                    ? 'bg-[#FACC15] text-[#1C1917] shadow-sm'
                    : 'text-[#6B6559] hover:text-[#1C1917]'
                }`}
              >
                Lender
              </button>
            </div>
          )}

          {isBorrower && (
            <Link
              to="/explore?wishlist=true"
              className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-[#EFE9D5] bg-white text-[#6B6559] transition hover:border-[#EAB308] hover:text-[#B45309] sm:inline-flex"
              title="Saved items"
            >
              <Heart className="h-4 w-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FACC15] px-1 text-[10px] font-extrabold text-[#1C1917]">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
          )}

          {user && (
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileOpen(false);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#EFE9D5] bg-white text-[#6B6559] transition hover:border-[#EAB308] hover:text-[#B45309]"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#16A36A] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-3 w-80 overflow-hidden rounded-2xl border border-[#EFE9D5] bg-white shadow-float">
                  <div className="flex items-center justify-between border-b border-[#EFE9D5] bg-[#FEFCE8] px-4 py-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#1C1917]">
                      Activity Feed
                    </span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-xs font-bold text-[#B45309] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 divide-y divide-[#EFE9D5] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-8 text-center text-xs text-[#6B6559]">
                        You're all caught up.
                      </p>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <Link
                          key={n.id}
                          to={n.link || '/'}
                          onClick={() => setNotifOpen(false)}
                          className={`block px-4 py-3 transition hover:bg-[#FEFCE8] ${
                            !n.is_read ? 'bg-[#FEF9C3]/45' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-[#1C1917]">{n.title}</p>
                            {!n.is_read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#EAB308]" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#6B6559]">{n.message}</p>
                          <p className="mt-1 text-[10px] font-medium text-[#6B6559]">
                            {formatDateTime(n.created_at)}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-full border border-[#EFE9D5] bg-white py-1 pl-1.5 pr-3 shadow-sm transition hover:border-[#EAB308]"
              >
                <img
                  src={
                    user.avatar_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=FACC15&color=1C1917`
                  }
                  alt={user.full_name}
                  className="h-7 w-7 rounded-full object-cover"
                />
                <div className="hidden text-left sm:block">
                  <p className="max-w-[95px] truncate text-xs font-bold text-[#1C1917]">
                    {user.full_name.split(' ')[0]}
                  </p>
                  <p className="text-[10px] font-semibold tabular-nums text-[#16A36A]">
                    {formatCurrency(user.wallet_balance || 0)}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#6B6559]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-[#EFE9D5] bg-white p-2 shadow-float">
                  <div className="mb-1 rounded-xl bg-[#FEFCE8] px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-[#1C1917]">{user.full_name}</p>
                    <p className="truncate text-xs text-[#6B6559]">{user.email}</p>
                  </div>
                  <div className="space-y-0.5">
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#FEFCE8]"
                    >
                      <User className="h-4 w-4 text-[#CA8A04]" />
                      Profile &amp; Verification
                    </Link>
                    {isBorrower && (
                      <Link
                        to="/my-rentals"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#FEFCE8]"
                      >
                        <PackageCheck className="h-4 w-4 text-[#CA8A04]" />
                        My Rentals
                      </Link>
                    )}
                    {isLender && (
                      <>
                        <Link
                          to="/my-listings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#FEFCE8]"
                        >
                          <PackageCheck className="h-4 w-4 text-[#CA8A04]" />
                          My Listings
                        </Link>
                        <Link
                          to="/list-item"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#FEFCE8]"
                        >
                          <PlusCircle className="h-4 w-4 text-[#CA8A04]" />
                          List an Item
                        </Link>
                      </>
                    )}
                    <Link
                      to="/wallet"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#FEFCE8]"
                    >
                      <Wallet className="h-4 w-4 text-[#CA8A04]" />
                      Wallet ({formatCurrency(user.wallet_balance || 0)})
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-bold text-[#A16207] hover:bg-[#FEF9C3]"
                      >
                        <Shield className="h-4 w-4" />
                        Admin Console
                      </Link>
                    )}
                    <div className="my-1 border-t border-[#EFE9D5]" />
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setAuthModalOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-[#6B6559] hover:bg-[#FEFCE8]"
                    >
                      <Sparkles className="h-4 w-4 text-[#CA8A04]" />
                      Switch Account
                    </button>
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAuthModalOpen(true)}
                className="rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-extrabold text-[#1C1917] shadow-sm transition hover:bg-[#EAB308]"
              >
                Sign In
              </button>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EFE9D5] text-[#1C1917] md:hidden"
            aria-label="Toggle mobile menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#EFE9D5] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-1.5">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FEFCE8]">
              Home
            </Link>
            {isBorrower && (
              <Link to="/explore" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FEFCE8]">
                Explore Gear
              </Link>
            )}
            {(!user || isLender) && (
              <Link to="/list-item" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FEFCE8]">
                List an Item
              </Link>
            )}
            {user && (
              <>
                {isBorrower ? (
                  <Link to="/my-rentals" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FEFCE8]">
                    My Rentals
                  </Link>
                ) : (
                  <Link to="/my-listings" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FEFCE8]">
                    My Listings
                  </Link>
                )}
                <Link to="/returns" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FEFCE8]">
                  {isLender ? 'Return Inspections' : 'My Returns'}
                </Link>
                <Link to="/wallet" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FEFCE8]">
                  {isLender ? 'Wallet & Earnings' : 'Payments & Deposits'}
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-[#FEFCE8]">
                  Profile &amp; Settings
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="rounded-xl bg-[#1C1917] px-3.5 py-2.5 text-sm font-semibold text-[#FACC15]">
                    Admin Dashboard
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
