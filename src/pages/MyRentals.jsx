import { useEffect, useState } from 'react';
import {
  Camera,
  Clock,
  Eye,
  Package,
  RotateCcw,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import BookingCard from '../components/BookingCard';
import { useAuth } from '../context/AuthContext';
import {
  fetchBookings,
  submitItemReturn,
  updateBookingStatus,
} from '../services/bookingService';
import { uploadMarketplaceImage } from '../services/supabase';
import { formatCurrency, formatDate, formatStatusLabel } from '../utils/formatters';

export default function MyRentals() {
  const { user, setRoleMode } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');

  const [detailBooking, setDetailBooking] = useState(null);
  const [returnBooking, setReturnBooking] = useState(null);
  const [conditionStatus, setConditionStatus] = useState('Like New');
  const [returnNotes, setReturnNotes] = useState('');
  const [afterPhotos, setAfterPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const loadRentals = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await fetchBookings({ borrowerId: user.id });
      setBookings(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setRoleMode('borrower');
    loadRentals();
  }, [user?.id]);

  const ongoing = bookings.filter((b) => ['active', 'return_pending', 'disputed'].includes(b.status));
  const upcoming = bookings.filter((b) => ['pending', 'confirmed'].includes(b.status));
  const completed = bookings.filter((b) => ['completed', 'cancelled'].includes(b.status));

  const visibleList =
    tab === 'ongoing'
      ? ongoing
      : tab === 'upcoming'
      ? upcoming
      : tab === 'completed'
      ? completed
      : bookings;

  const handleCancel = async (bookingId) => {
    try {
      await updateBookingStatus(bookingId, 'cancelled', {
        cancellation_reason: 'Cancelled by borrower prior to pickup',
      });
      toast.success('Booking cancelled & security deposit refunded.');
      loadRentals();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      const urls = await Promise.all(files.map((f) => uploadMarketplaceImage(f, user.id)));
      setAfterPhotos((prev) => [...prev, ...urls]);
      toast.success('Return photo uploaded');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    if (!returnBooking) return;
    setSubmitting(true);
    try {
      await submitItemReturn({
        booking: returnBooking,
        borrowerId: user.id,
        conditionStatus,
        borrowerNotes: returnNotes,
        afterPhotos,
      });
      toast.success('Return submitted! Waiting for owner inspection.');
      setReturnBooking(null);
      setReturnNotes('');
      setAfterPhotos([]);
      loadRentals();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#B45309]">
            Borrower Dashboard
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1C1917]">
            My Rentals
          </h1>
        </div>
        <Link
          to="/explore"
          className="inline-flex items-center justify-center rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-bold text-[#1C1917] shadow-sm transition hover:bg-[#EAB308]"
        >
          Browse More Gear
        </Link>
      </div>

      {/* Bento Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#EFE9D5] bg-white p-5 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B6559]">Ongoing</p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-[#B45309]">
            {ongoing.length}
          </p>
        </div>
        <div className="rounded-3xl border border-[#EFE9D5] bg-white p-5 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B6559]">Upcoming</p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-[#1C1917]">
            {upcoming.length}
          </p>
        </div>
        <div className="rounded-3xl border border-[#EFE9D5] bg-white p-5 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B6559]">Completed</p>
          <p className="mt-2 text-3xl font-extrabold tabular-nums text-[#16A36A]">
            {completed.length}
          </p>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `All (${bookings.length})` },
          { key: 'ongoing', label: `Ongoing (${ongoing.length})` },
          { key: 'upcoming', label: `Upcoming (${upcoming.length})` },
          { key: 'completed', label: `History (${completed.length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === t.key
                ? 'bg-[#FACC15] text-[#1C1917] shadow-sm'
                : 'border border-[#EFE9D5] bg-white text-[#6B6559] hover:text-[#1C1917]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl bg-white" />
      ) : visibleList.length === 0 ? (
        <div className="rounded-3xl border border-[#EFE9D5] bg-white p-12 text-center shadow-card">
          <Package className="mx-auto h-10 w-10 text-[#6B6559]" />
          <p className="mt-3 font-extrabold text-[#1C1917]">No rentals in this view</p>
          <Link to="/explore" className="mt-3 inline-block text-sm font-bold text-[#B45309] underline">
            Find something to borrow
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleList.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              role="borrower"
              actions={
                <>
                  <div className="flex items-center gap-1 rounded-full bg-[#FEFCE8] px-3 py-1 text-xs font-bold text-[#6B6559]">
                    <Clock className="h-3.5 w-3.5 text-[#CA8A04]" />
                    Due: {formatDate(b.end_date)}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setDetailBooking(b)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#EFE9D5] px-3.5 py-1.5 text-xs font-bold text-[#1C1917] hover:bg-[#FEFCE8]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </button>

                    {['active', 'confirmed'].includes(b.status) && (
                      <button
                        onClick={() => {
                          setReturnBooking(b);
                          setAfterPhotos(b.product?.images?.slice(0, 1) || []);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#FACC15] px-3.5 py-1.5 text-xs font-bold text-[#1C1917] hover:bg-[#EAB308]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Return Item
                      </button>
                    )}

                    {['pending', 'confirmed'].includes(b.status) && (
                      <button
                        onClick={() => handleCancel(b.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>
                </>
              }
            />
          ))}
        </div>
      )}

      {/* Details Modal */}
      {detailBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-3xl border border-[#EFE9D5] bg-white p-7 shadow-float">
            <button
              onClick={() => setDetailBooking(null)}
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#FEFCE8] text-[#6B6559] hover:text-[#1C1917]"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 className="text-lg font-extrabold text-[#1C1917]">Booking Summary</h3>
            <p className="font-mono text-xs text-[#6B6559]">ID: {detailBooking.id}</p>

            <div className="mt-4 space-y-2.5 rounded-2xl bg-[#FEFCE8] p-4 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#6B6559]">Item</span>
                <span className="font-bold text-[#1C1917]">{detailBooking.product?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6559]">Status</span>
                <span className="font-bold text-[#B45309]">
                  {formatStatusLabel(detailBooking.status)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6559]">Period</span>
                <span>
                  {formatDate(detailBooking.start_date)} – {formatDate(detailBooking.end_date)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6559]">Rental Cost</span>
                <span>{formatCurrency(detailBooking.rental_cost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6559]">Platform Fee</span>
                <span>{formatCurrency(detailBooking.platform_fee)}</span>
              </div>
              <div className="flex justify-between text-[#16A36A]">
                <span>Security Deposit</span>
                <span className="font-bold">
                  {formatCurrency(detailBooking.security_deposit)} (
                  {formatStatusLabel(detailBooking.deposit?.status || 'held')})
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EFE9D5] pt-2.5 font-extrabold">
                <span>Total Paid</span>
                <span>{formatCurrency(detailBooking.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Return Modal */}
      {returnBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-md">
          <form
            onSubmit={handleReturnSubmit}
            className="relative w-full max-w-lg rounded-3xl border border-[#EFE9D5] bg-white p-7 shadow-float"
          >
            <button
              type="button"
              onClick={() => setReturnBooking(null)}
              className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#FEFCE8] text-[#6B6559] hover:text-[#1C1917]"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-extrabold text-[#1C1917]">Submit Item Return</h3>
            <p className="mt-1 text-xs text-[#6B6559]">{returnBooking.product?.title}</p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#1C1917]">
                  Current Condition
                </label>
                <select
                  value={conditionStatus}
                  onChange={(e) => setConditionStatus(e.target.value)}
                  className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#EAB308]"
                >
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Minor Wear">Minor Wear</option>
                  <option value="Damaged">Damaged</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#1C1917]">
                  After-Rental Photos
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#EAB308]/60 bg-[#FEFCE8] py-4 text-xs font-bold text-[#B45309] hover:bg-[#FEF9C3]/60">
                  <Camera className="h-4 w-4" />
                  Upload Condition Photos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {afterPhotos.length > 0 && (
                  <div className="mt-2.5 flex gap-2 overflow-x-auto">
                    {afterPhotos.map((src, idx) => (
                      <img
                        key={idx}
                        src={src}
                        alt=""
                        className="h-16 w-20 rounded-xl border border-[#EFE9D5] object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#1C1917]">
                  Return Notes
                </label>
                <textarea
                  rows={3}
                  value={returnNotes}
                  onChange={(e) => setReturnNotes(e.target.value)}
                  placeholder="Everything cleaned, charged, and packed..."
                  className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm outline-none focus:border-[#EAB308]"
                />
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-xs font-semibold text-[#16A36A]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>
                  Once approved, your {formatCurrency(returnBooking.security_deposit)} deposit is refunded automatically.
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-[#FACC15] py-3 text-sm font-bold text-[#1C1917] hover:bg-[#EAB308] disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Confirm Item Returned'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
