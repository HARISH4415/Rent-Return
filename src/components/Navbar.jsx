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
import logoImg from '../assets/logo.png';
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
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all ${
      isActive
        ? 'bg-[#EFE9FA] text-[#5420A8]'
        : 'text-[#77738A] hover:bg-[#F8F7FC] hover:text-[#19152B]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE6F2]/90 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[84px] w-full max-w-[1600px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Brand + Primary Nav */}
        <div className="flex items-center gap-6 md:gap-12 lg:gap-16">
          <Link to="/" className="group flex shrink-0 items-center">
            <img
              src={logoImg}
              alt="Rent & Return — Borrow First, Buy Later"
              className="h-16 w-auto object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-[1.02] sm:h-[74px]"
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
                className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-[#19152B] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5420A8]"
              >
                <Shield className="h-3.5 w-3.5 text-violet-300" />
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {user && (
            <div className="hidden items-center rounded-full border border-[#EAE6F2] bg-[#F8F7FC] p-1 lg:flex">
              <button
                onClick={() => handleModeToggle('borrower')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                  activeMode === 'borrower'
                    ? 'bg-[#5420A8] text-white shadow-sm'
                    : 'text-[#77738A] hover:text-[#19152B]'
                }`}
              >
                Borrower
              </button>
              <button
                onClick={() => handleModeToggle('lender')}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-all ${
                  activeMode === 'lender'
                    ? 'bg-[#5420A8] text-white shadow-sm'
                    : 'text-[#77738A] hover:text-[#19152B]'
                }`}
              >
                Lender
              </button>
            </div>
          )}

          {isBorrower && (
            <Link
              to="/explore?wishlist=true"
              className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-[#EAE6F2] bg-white text-[#77738A] transition hover:border-[#7C3AED] hover:text-[#5420A8] sm:inline-flex"
              title="Saved items"
            >
              <Heart className="h-4 w-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#7C3AED] px-1 text-[10px] font-bold text-white">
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
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE6F2] bg-white text-[#77738A] transition hover:border-[#7C3AED] hover:text-[#5420A8]"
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
                <div className="absolute right-0 mt-3 w-80 overflow-hidden rounded-2xl border border-[#EAE6F2] bg-white shadow-float">
                  <div className="flex items-center justify-between border-b border-[#EAE6F2] bg-[#F8F7FC] px-4 py-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#19152B]">
                      Activity Feed
                    </span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-[#5420A8] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 divide-y divide-[#EAE6F2] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-8 text-center text-xs text-[#77738A]">
                        You're all caught up.
                      </p>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <Link
                          key={n.id}
                          to={n.link || '/'}
                          onClick={() => setNotifOpen(false)}
                          className={`block px-4 py-3 transition hover:bg-[#F8F7FC] ${
                            !n.is_read ? 'bg-[#EFE9FA]/40' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-[#19152B]">{n.title}</p>
                            {!n.is_read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#7C3AED]" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#77738A]">{n.message}</p>
                          <p className="mt-1 text-[10px] font-medium text-[#77738A]">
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
                className="flex items-center gap-2 rounded-full border border-[#EAE6F2] bg-white py-1 pl-1.5 pr-3 shadow-sm transition hover:border-[#7C3AED]"
              >
                <img
                  src={
                    user.avatar_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.full_name)}&background=5420A8&color=fff`
                  }
                  alt={user.full_name}
                  className="h-7 w-7 rounded-full object-cover"
                />
                <div className="hidden text-left sm:block">
                  <p className="max-w-[95px] truncate text-xs font-bold text-[#19152B]">
                    {user.full_name.split(' ')[0]}
                  </p>
                  <p className="text-[10px] font-semibold tabular-nums text-[#16A36A]">
                    {formatCurrency(user.wallet_balance || 0)}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#77738A]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-[#EAE6F2] bg-white p-2 shadow-float">
                  <div className="mb-1 rounded-xl bg-[#F8F7FC] px-3 py-2.5">
                    <p className="truncate text-sm font-bold text-[#19152B]">{user.full_name}</p>
                    <p className="truncate text-xs text-[#77738A]">{user.email}</p>
                  </div>
                  <div className="space-y-0.5">
                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#19152B] hover:bg-[#F8F7FC]"
                    >
                      <User className="h-4 w-4 text-[#5420A8]" />
                      Profile &amp; Verification
                    </Link>
                    {isBorrower && (
                      <Link
                        to="/my-rentals"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#19152B] hover:bg-[#F8F7FC]"
                      >
                        <PackageCheck className="h-4 w-4 text-[#5420A8]" />
                        My Rentals
                      </Link>
                    )}
                    {isLender && (
                      <>
                        <Link
                          to="/my-listings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#19152B] hover:bg-[#F8F7FC]"
                        >
                          <PackageCheck className="h-4 w-4 text-[#5420A8]" />
                          My Listings
                        </Link>
                        <Link
                          to="/list-item"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#19152B] hover:bg-[#F8F7FC]"
                        >
                          <PlusCircle className="h-4 w-4 text-[#5420A8]" />
                          List an Item
                        </Link>
                      </>
                    )}
                    <Link
                      to="/wallet"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#19152B] hover:bg-[#F8F7FC]"
                    >
                      <Wallet className="h-4 w-4 text-[#5420A8]" />
                      Wallet ({formatCurrency(user.wallet_balance || 0)})
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#5420A8] hover:bg-[#EFE9FA]"
                      >
                        <Shield className="h-4 w-4" />
                        Admin Console
                      </Link>
                    )}
                    <div className="my-1 border-t border-[#EAE6F2]" />
                    <button
                      onClick={() => {
                        setProfileOpen(false);
                        setAuthModalOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-[#77738A] hover:bg-[#F8F7FC]"
                    >
                      <Sparkles className="h-4 w-4 text-[#7C3AED]" />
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
                className="rounded-full bg-[#5420A8] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#43188A]"
              >
                Sign In
              </button>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE6F2] text-[#19152B] md:hidden"
            aria-label="Toggle mobile menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#EAE6F2] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-1.5">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]">
              Home
            </Link>
            {isBorrower && (
              <Link to="/explore" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]">
                Explore Gear
              </Link>
            )}
            {(!user || isLender) && (
              <Link to="/list-item" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]">
                List an Item
              </Link>
            )}
            {user && (
              <>
                {isBorrower ? (
                  <Link to="/my-rentals" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]">
                    My Rentals
                  </Link>
                ) : (
                  <Link to="/my-listings" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]">
                    My Listings
                  </Link>
                )}
                <Link to="/returns" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]">
                  {isLender ? 'Return Inspections' : 'My Returns'}
                </Link>
                <Link to="/wallet" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]">
                  {isLender ? 'Wallet & Earnings' : 'Payments & Deposits'}
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#19152B] hover:bg-[#F8F7FC]">
                  Profile &amp; Settings
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="rounded-xl bg-[#19152B] px-3.5 py-2.5 text-sm font-semibold text-white">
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
