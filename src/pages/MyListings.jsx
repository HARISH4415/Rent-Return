import { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Play,
  PlusCircle,
  Power,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import BookingCard from '../components/BookingCard';
import { useAuth } from '../context/AuthContext';
import {
  fetchBookings,
  updateBookingStatus,
} from '../services/bookingService';
import { fetchWalletSummary } from '../services/paymentService';
import {
  deleteProduct,
  fetchProducts,
  updateProduct,
} from '../services/productService';
import { formatCurrency, formatStatusLabel, getStatusBadgeStyle } from '../utils/formatters';

export default function MyListings() {
  const { user, setRoleMode } = useAuth();
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [wallet, setWallet] = useState({ totalEarnings: 0, pendingEarnings: 0 });
  const [loading, setLoading] = useState(true);

  const loadLenderData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [prods, bkgs, wal] = await Promise.all([
        fetchProducts({ ownerId: user.id, includeAllStatuses: true }),
        fetchBookings({ lenderId: user.id }),
        fetchWalletSummary(user.id),
      ]);
      setListings(prods);
      setRequests(bkgs);
      setWallet(wal);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setRoleMode('lender');
    loadLenderData();
  }, [user?.id]);

  const handleToggleListingStatus = async (product) => {
    const nextStatus = product.status === 'active' ? 'inactive' : 'active';
    try {
      await updateProduct(product.id, { status: nextStatus });
      toast.success(`Listing marked ${nextStatus}`);
      loadLenderData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteListing = async (productId) => {
    try {
      await deleteProduct(productId);
      toast.success('Listing deleted');
      loadLenderData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleBookingAction = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, status);
      toast.success(`Booking marked ${formatStatusLabel(status)}`);
      loadLenderData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const activeCount = listings.filter((l) => l.status === 'active').length;
  const bookedCount = requests.filter((r) => ['confirmed', 'active'].includes(r.status)).length;
  const inactiveCount = listings.filter((l) => l.status === 'inactive').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#7C3AED]">
            Lender Dashboard
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#19152B]">
            My Listings &amp; Requests
          </h1>
        </div>
        <Link
          to="/list-item"
          className="inline-flex items-center gap-2 rounded-full bg-[#5420A8] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#43188A]"
        >
          <PlusCircle className="h-4 w-4" />
          List New Item
        </Link>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-3xl border border-[#EAE6F2] bg-white p-4 shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#77738A]">Total</p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#19152B]">
            {listings.length}
          </p>
        </div>
        <div className="rounded-3xl border border-[#EAE6F2] bg-white p-4 shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#77738A]">Active</p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#16A36A]">
            {activeCount}
          </p>
        </div>
        <div className="rounded-3xl border border-[#EAE6F2] bg-white p-4 shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#77738A]">Booked</p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#7C3AED]">
            {bookedCount}
          </p>
        </div>
        <div className="rounded-3xl border border-[#EAE6F2] bg-white p-4 shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#77738A]">Paused</p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#77738A]">
            {inactiveCount}
          </p>
        </div>
        <div className="rounded-3xl bg-[#19152B] p-4 text-white shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">Earnings</p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-emerald-400">
            {formatCurrency(wallet.totalEarnings)}
          </p>
        </div>
      </div>

      {/* Incoming Requests */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-[#19152B]">
          Booking Requests ({requests.length})
        </h2>

        {requests.length === 0 ? (
          <div className="rounded-3xl border border-[#EAE6F2] bg-white p-8 text-center text-sm text-[#77738A]">
            No booking requests yet.
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <BookingCard
                key={req.id}
                booking={req}
                role="lender"
                actions={
                  <div className="flex flex-wrap gap-2">
                    {req.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleBookingAction(req.id, 'confirmed')}
                          className="inline-flex items-center gap-1 rounded-full bg-[#16A36A] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleBookingAction(req.id, 'cancelled')}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Decline
                        </button>
                      </>
                    )}
                    {req.status === 'confirmed' && (
                      <button
                        onClick={() => handleBookingAction(req.id, 'active')}
                        className="inline-flex items-center gap-1 rounded-full bg-[#5420A8] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#43188A]"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Mark Handed Over
                      </button>
                    )}
                    {req.status === 'return_pending' && (
                      <Link
                        to="/returns"
                        className="rounded-full bg-[#7C3AED] px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        Inspect Return
                      </Link>
                    )}
                  </div>
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Listings Management */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-[#19152B]">Your Inventory</h2>

        {loading ? (
          <div className="h-44 animate-pulse rounded-3xl bg-white" />
        ) : listings.length === 0 ? (
          <div className="rounded-3xl border border-[#EAE6F2] bg-white p-10 text-center">
            <p className="font-extrabold text-[#19152B]">You haven't listed any items yet.</p>
            <Link
              to="/list-item"
              className="mt-4 inline-block rounded-full bg-[#5420A8] px-6 py-2.5 text-xs font-bold text-white"
            >
              Create First Listing
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {listings.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EAE6F2] bg-white p-4 shadow-card sm:flex-row"
              >
                <div className="flex gap-4">
                  <img
                    src={item.images?.[0]}
                    alt={item.title}
                    className="h-24 w-24 shrink-0 rounded-2xl object-cover"
                  />
                  <div>
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${getStatusBadgeStyle(
                        item.status
                      )}`}
                    >
                      {formatStatusLabel(item.status)}
                    </span>
                    <Link
                      to={`/products/${item.id}`}
                      className="mt-1 block text-sm font-extrabold text-[#19152B] hover:text-[#5420A8]"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-xs font-semibold tabular-nums text-[#77738A]">
                      {formatCurrency(item.price_per_day)}/d &bull; Deposit:{' '}
                      {formatCurrency(item.security_deposit)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#77738A]">
                      {item.rental_count || 0} completed rentals
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:flex-col sm:items-end sm:justify-center">
                  <Link
                    to={`/list-item?edit=${item.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#EAE6F2] px-3 py-1.5 text-xs font-bold text-[#19152B] hover:bg-[#F8F7FC]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    onClick={() => handleToggleListingStatus(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#EAE6F2] px-3 py-1.5 text-xs font-bold text-[#5420A8] hover:bg-[#EFE9FA]"
                  >
                    <Power className="h-3.5 w-3.5" />
                    {item.status === 'active' ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDeleteListing(item.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
