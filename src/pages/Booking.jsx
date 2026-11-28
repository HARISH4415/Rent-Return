import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Lock,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  checkProductDateAvailability,
  createRentalBooking,
} from '../services/bookingService';
import { fetchProductById } from '../services/productService';
import {
  addDaysISO,
  calculateDaysInclusive,
  formatCurrency,
  getTodayISO,
} from '../utils/formatters';
import { calculateBookingPricing } from '../utils/pricing';

export default function Booking() {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const today = getTodayISO();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(searchParams.get('start') || addDaysISO(today, 1));
  const [endDate, setEndDate] = useState(searchParams.get('end') || addDaysISO(today, 3));
  const [availability, setAvailability] = useState({ available: true, conflicts: [] });
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Visa •••• 4242');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProductById(productId)
      .then(setProduct)
      .finally(() => setLoading(false));
  }, [productId]);

  useEffect(() => {
    if (!productId || !startDate || !endDate) return;
    checkProductDateAvailability(productId, startDate, endDate).then(setAvailability);
  }, [productId, startDate, endDate]);

  useEffect(() => {
    if (user?.payment_methods?.length) {
      const pm = user.payment_methods[0];
      setPaymentMethod(`${pm.brand} •••• ${pm.last4}`);
    }
  }, [user]);

  const daysCount = calculateDaysInclusive(startDate, endDate);
  const pricing = calculateBookingPricing({
    pricePerDay: product?.price_per_day || 0,
    securityDeposit: product?.security_deposit || 0,
    daysCount,
  });

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!product) return;
    if (!availability.available) {
      toast.error('Selected dates overlap an existing booking.');
      return;
    }
    setSubmitting(true);
    try {
      await createRentalBooking({
        product,
        borrowerId: user.id,
        startDate,
        endDate,
        paymentMethod,
        notes,
      });
      await refreshUser();
      toast.success('Booking confirmed & deposit held securely!');
      navigate('/my-rentals');
    } catch (err) {
      toast.error(err.message || 'Could not complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-80 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-lg font-extrabold text-[#19152B]">Product unavailable</p>
        <Link to="/explore" className="mt-3 inline-block text-sm font-bold text-[#5420A8] underline">
          Browse available items
        </Link>
      </div>
    );
  }

  const paymentOptions = [
    ...(user?.payment_methods?.map((pm) => `${pm.brand} •••• ${pm.last4}`) || []),
    'Visa •••• 4242',
    'Apple Pay / Instant Card',
    'Bank Transfer (ACH)',
  ].filter((v, i, arr) => arr.indexOf(v) === i);

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10">
      <Link
        to={`/products/${product.id}`}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6F2] bg-white px-4 py-1.5 text-xs font-bold text-[#77738A] hover:text-[#5420A8]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Item
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#19152B]">
        Secure Rental Checkout
      </h1>

      {/* Timeline Strip */}
      <div className="mt-6 grid gap-3 rounded-3xl border border-[#EAE6F2] bg-white p-4 shadow-card sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl bg-[#F8F7FC] p-3">
          <Calendar className="h-5 w-5 text-[#5420A8]" />
          <div>
            <p className="text-xs font-extrabold text-[#19152B]">1. Reserve &amp; Pick Up</p>
            <p className="text-[11px] text-[#77738A]">Meet owner in {product.location}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-[#F8F7FC] p-3">
          <ShieldCheck className="h-5 w-5 text-[#7C3AED]" />
          <div>
            <p className="text-xs font-extrabold text-[#19152B]">2. Escrow Protection</p>
            <p className="text-[11px] text-[#77738A]">Deposit held safely while you borrow</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-[#F8F7FC] p-3">
          <RotateCcw className="h-5 w-5 text-[#16A36A]" />
          <div>
            <p className="text-xs font-extrabold text-[#19152B]">3. Return &amp; Refund</p>
            <p className="text-[11px] text-[#77738A]">Deposit released after inspection</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleConfirm} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-[#EAE6F2] bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#19152B]">
              <Calendar className="h-5 w-5 text-[#5420A8]" />
              Rental Dates
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#19152B]">Pickup Date</label>
                <input
                  type="date"
                  min={today}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (e.target.value > endDate) setEndDate(e.target.value);
                  }}
                  className="w-full rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm font-medium outline-none focus:border-[#5420A8]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#19152B]">Return Date</label>
                <input
                  type="date"
                  min={startDate || today}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm font-medium outline-none focus:border-[#5420A8]"
                />
              </div>
            </div>
            {!availability.available && (
              <p className="mt-3 rounded-2xl bg-rose-50 p-3 text-xs font-bold text-rose-600">
                Selected dates overlap an existing booking.
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-[#EAE6F2] bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#19152B]">
              <CreditCard className="h-5 w-5 text-[#5420A8]" />
              Payment Method
            </h2>
            <div className="mt-4 space-y-2.5">
              {paymentOptions.map((option) => (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition ${
                    paymentMethod === option
                      ? 'border-[#5420A8] bg-[#EFE9FA]/60'
                      : 'border-[#EAE6F2] hover:bg-[#F8F7FC]'
                  }`}
                >
                  <span className="text-sm font-bold text-[#19152B]">{option}</span>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === option}
                    onChange={() => setPaymentMethod(option)}
                    className="h-4 w-4 accent-[#5420A8]"
                  />
                </label>
              ))}
            </div>

            <div className="mt-5">
              <label className="mb-1.5 block text-xs font-bold text-[#19152B]">
                Message for Owner (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred pickup time or accessory questions..."
                className="w-full rounded-2xl border border-[#EAE6F2] px-4 py-2.5 text-sm outline-none focus:border-[#5420A8]"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#EAE6F2] bg-white p-6 shadow-card">
            <div className="flex gap-3.5 border-b border-[#EAE6F2] pb-5">
              <img
                src={product.images?.[0]}
                alt={product.title}
                className="h-20 w-24 shrink-0 rounded-2xl object-cover"
              />
              <div>
                <span className="rounded-full bg-[#EFE9FA] px-2.5 py-0.5 text-[10px] font-bold text-[#5420A8]">
                  {product.category?.name}
                </span>
                <h3 className="mt-1 text-sm font-extrabold text-[#19152B]">{product.title}</h3>
                <p className="mt-1 text-xs text-[#77738A]">
                  Owner: {product.owner?.full_name} &bull; {product.location}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 text-sm tabular-nums">
              <div className="flex justify-between text-[#77738A]">
                <span>Duration</span>
                <span className="font-bold text-[#19152B]">{pricing.daysCount} days</span>
              </div>
              <div className="flex justify-between text-[#77738A]">
                <span>
                  Rental ({formatCurrency(pricing.dailyRate)} &times; {pricing.daysCount})
                </span>
                <span className="font-bold text-[#19152B]">
                  {formatCurrency(pricing.rentalCost)}
                </span>
              </div>
              <div className="flex justify-between text-[#77738A]">
                <span>Platform fee (8%)</span>
                <span className="font-bold text-[#19152B]">
                  {formatCurrency(pricing.platformFee)}
                </span>
              </div>
              <div className="flex justify-between text-[#16A36A]">
                <span>Refundable security deposit</span>
                <span className="font-bold">{formatCurrency(pricing.securityDeposit)}</span>
              </div>

              <div className="flex justify-between border-t border-[#EAE6F2] pt-3 text-lg font-extrabold text-[#19152B]">
                <span>Total Payment</span>
                <span>{formatCurrency(pricing.totalPayment)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !availability.available || pricing.daysCount <= 0}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#5420A8] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#43188A] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {submitting
                ? 'Confirming...'
                : `Confirm Booking • ${formatCurrency(pricing.totalPayment)}`}
            </button>

            <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[#F8F7FC] p-3.5 text-xs text-[#77738A]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
              <span>
                Your {formatCurrency(pricing.securityDeposit)} deposit is held safely in escrow and refunded automatically upon approved return.
              </span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
