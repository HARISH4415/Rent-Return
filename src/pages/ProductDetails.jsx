import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Heart,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import LocationMap from '../components/LocationMap';
import { useAuth } from '../context/AuthContext';
import {
  checkProductDateAvailability,
  fetchBookings,
  fetchMessagesForUser,
  sendMessage,
} from '../services/bookingService';
import {
  addProductReview,
  fetchProductById,
  fetchProductReviews,
} from '../services/productService';
import {
  addDaysISO,
  calculateDaysInclusive,
  FALLBACK_PRODUCT_IMAGE,
  formatCurrency,
  formatDate,
  formatDateTime,
  getTodayISO,
} from '../utils/formatters';
import { calculateBookingPricing } from '../utils/pricing';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, wishlistIds, toggleWishlist, setAuthModalOpen } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [productBookings, setProductBookings] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);

  const today = getTodayISO();
  const [startDate, setStartDate] = useState(addDaysISO(today, 1));
  const [endDate, setEndDate] = useState(addDaysISO(today, 3));
  const [availability, setAvailability] = useState({ available: true, conflicts: [] });

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [prod, revs, bkgs] = await Promise.all([
        fetchProductById(id),
        fetchProductReviews(id),
        fetchBookings({ productId: id }),
      ]);
      setProduct(prod);
      setReviews(revs);
      setProductBookings(
        bkgs.filter((b) => ['pending', 'confirmed', 'active', 'return_pending'].includes(b.status))
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    if (!id || !startDate || !endDate) return;
    checkProductDateAvailability(id, startDate, endDate).then(setAvailability);
  }, [id, startDate, endDate]);

  const loadChat = async () => {
    if (!user || !product) return;
    const all = await fetchMessagesForUser(user.id);
    setMessages(
      all.filter(
        (m) =>
          (m.sender_id === product.owner_id || m.recipient_id === product.owner_id) &&
          (!m.product_id || m.product_id === product.id)
      )
    );
  };

  const openChat = async () => {
    if (!user) {
      setAuthModalOpen(true);
      toast.error('Please sign in to chat with the owner.');
      return;
    }
    await loadChat();
    setChatOpen(true);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    try {
      await sendMessage({
        senderId: user.id,
        recipientId: product.owner_id,
        productId: product.id,
        body: messageText,
      });
      setMessageText('');
      await loadChat();
      toast.success('Message sent');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRequestRent = () => {
    if (!user) {
      setAuthModalOpen(true);
      toast.error('Please sign in to request a booking.');
      return;
    }
    if (product.owner_id === user.id) {
      toast.error('This is your own listing.');
      return;
    }
    if (!availability.available) {
      toast.error('Selected dates overlap an existing booking.');
      return;
    }
    navigate(`/booking/${product.id}?start=${startDate}&end=${endDate}`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await addProductReview({
        productId: product.id,
        reviewerId: user.id,
        revieweeId: product.owner_id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewComment('');
      toast.success('Review published!');
      await loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-[1600px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="h-96 animate-pulse rounded-3xl bg-white" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-2xl font-extrabold text-[#1C1917]">Item not found</h2>
        <Link to="/explore" className="mt-4 inline-block text-sm font-bold text-[#B45309] underline">
          Back to Explore
        </Link>
      </div>
    );
  }

  const daysCount = calculateDaysInclusive(startDate, endDate);
  const pricing = calculateBookingPricing({
    pricePerDay: product.price_per_day,
    securityDeposit: product.security_deposit,
    daysCount,
  });
  const isSaved = wishlistIds.includes(product.id);
  const images = product.images?.length ? product.images : [FALLBACK_PRODUCT_IMAGE];

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE9D5] bg-white px-4 py-1.5 text-xs font-bold text-[#6B6559] shadow-sm transition hover:border-[#EAB308] hover:text-[#1C1917]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Marketplace
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left: Editorial Gallery & Details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-[#EFE9D5] bg-white p-3.5 shadow-card">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#FEFCE8]">
              <img
                src={images[selectedImage] || images[0]}
                alt={product.title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold shadow-md backdrop-blur-md transition ${
                  isSaved
                    ? 'bg-[#FACC15] text-[#1C1917]'
                    : 'bg-white/90 text-[#1C1917] hover:bg-[#FEF9C3]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`h-18 w-24 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                      selectedImage === idx
                        ? 'border-[#EAB308]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-16 w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#EFE9D5] bg-white p-7 shadow-card">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-extrabold text-[#A16207]">
                {product.category?.name || 'Gear'}
              </span>
              <span className="rounded-full border border-[#EFE9D5] bg-[#FEFCE8] px-3 py-1 text-xs font-bold text-[#1C1917]">
                Condition: {product.condition}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#1C1917] sm:text-3xl">
              {product.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-[#6B6559]">
              <span className="inline-flex items-center gap-1 font-bold text-[#1C1917]">
                <Star className="h-4 w-4 fill-[#EAB308] text-[#EAB308]" />
                {Number(product.rating || 4.9).toFixed(1)} ({reviews.length} reviews)
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <MapPin className="h-4 w-4 text-[#CA8A04]" />
                {product.location} &bull; {product.distanceMiles} mi away
              </span>
            </div>

            <div className="mt-6 border-t border-[#EFE9D5] pt-5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#6B6559]">
                Description &amp; Included Kit
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#1C1917]">
                {product.description}
              </p>
            </div>
          </div>

          {/* Owner Trust Dossier */}
          <div className="rounded-3xl border border-[#EFE9D5] bg-white p-6 shadow-card">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <img
                  src={
                    product.owner?.avatar_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      product.owner?.full_name || 'Owner'
                    )}&background=FACC15&color=1C1917`
                  }
                  alt={product.owner?.full_name}
                  className="h-14 w-14 rounded-2xl object-cover ring-2 ring-[#FEF9C3]"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-[#1C1917]">
                      {product.owner?.full_name || 'Verified Owner'}
                    </h3>
                    {product.owner?.identity_verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#16A36A]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        ID Verified
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#6B6559]">
                    {product.owner?.city} &bull; {product.owner?.rating || 4.9}★ &bull;{' '}
                    {product.owner?.total_reviews || 12} community reviews
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-semibold text-[#16A36A]">
                    {product.owner?.email_verified && (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Email Verified
                      </span>
                    )}
                    {product.owner?.phone_verified && (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Phone Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={openChat}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#EAB308] bg-[#FEFCE8] px-4 py-2.5 text-xs font-bold text-[#1C1917] transition hover:bg-[#FEF9C3]"
              >
                <MessageSquare className="h-4 w-4 text-[#CA8A04]" />
                Chat with Owner
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-[#EFE9D5] bg-white p-6 shadow-card">
            <h2 className="mb-3 text-base font-extrabold text-[#1C1917]">Pickup Area</h2>
            <LocationMap
              locationLabel={product.location}
              latitude={product.latitude}
              longitude={product.longitude}
              products={[product]}
              height="h-60"
            />
          </div>

          {/* Reviews */}
          <div className="rounded-3xl border border-[#EFE9D5] bg-white p-6 shadow-card">
            <h2 className="text-lg font-extrabold text-[#1C1917]">
              Verified Reviews ({reviews.length})
            </h2>

            <form onSubmit={handleReviewSubmit} className="mt-4 rounded-2xl bg-[#FEFCE8] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1C1917]">Write a Review</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          star <= reviewRating
                            ? 'fill-[#EAB308] text-[#EAB308]'
                            : 'text-[#EFE9D5]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how this item performed for your project..."
                  className="flex-1 rounded-xl border border-[#EFE9D5] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#EAB308]"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="rounded-xl bg-[#FACC15] px-4 py-2 text-xs font-extrabold text-[#1C1917] hover:bg-[#EAB308]"
                >
                  Post
                </button>
              </div>
            </form>

            <div className="mt-5 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-[#6B6559]">No reviews yet.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="border-b border-[#EFE9D5] pb-4 last:border-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={
                            rev.reviewer?.avatar_url ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              rev.reviewer?.full_name || 'User'
                            )}&background=FACC15&color=1C1917`
                          }
                          alt=""
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold text-[#1C1917]">
                            {rev.reviewer?.full_name || 'Member'}
                          </p>
                          <p className="text-[11px] text-[#6B6559]">{formatDate(rev.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-[#EAB308] text-[#EAB308]" />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-[#1C1917]">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Sticky Checkout Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#EFE9D5] bg-white p-7 shadow-card">
            <div className="flex items-baseline justify-between border-b border-[#EFE9D5] pb-5">
              <div>
                <span className="text-3xl font-extrabold tabular-nums text-[#1C1917]">
                  {formatCurrency(product.price_per_day)}
                </span>
                <span className="text-sm font-medium text-[#6B6559]"> / day</span>
              </div>
              <span className="rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-bold text-[#A16207]">
                {formatCurrency(product.security_deposit)} refundable deposit
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">Pickup</label>
                <input
                  type="date"
                  min={today}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (e.target.value > endDate) setEndDate(e.target.value);
                  }}
                  className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#EAB308]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#1C1917]">Return</label>
                <input
                  type="date"
                  min={startDate || today}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-2xl border border-[#EFE9D5] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#EAB308]"
                />
              </div>
            </div>

            {!availability.available && (
              <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                Selected dates overlap an existing booking. Choose another window.
              </div>
            )}

            {productBookings.length > 0 && (
              <div className="mt-4 rounded-2xl bg-[#FEFCE8] p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-[#1C1917]">
                  <Calendar className="h-3.5 w-3.5 text-[#CA8A04]" />
                  Already Reserved Dates
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {productBookings.map((b) => (
                    <span
                      key={b.id}
                      className="rounded-full border border-[#EFE9D5] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#6B6559]"
                    >
                      {formatDate(b.start_date)} – {formatDate(b.end_date)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 space-y-2.5 border-t border-[#EFE9D5] pt-4 text-sm tabular-nums">
              <div className="flex justify-between text-[#6B6559]">
                <span>
                  {formatCurrency(product.price_per_day)} &times; {pricing.daysCount}{' '}
                  {pricing.daysCount === 1 ? 'day' : 'days'}
                </span>
                <span className="font-bold text-[#1C1917]">
                  {formatCurrency(pricing.rentalCost)}
                </span>
              </div>
              <div className="flex justify-between text-[#6B6559]">
                <span>Platform fee (8%)</span>
                <span className="font-bold text-[#1C1917]">
                  {formatCurrency(pricing.platformFee)}
                </span>
              </div>
              <div className="flex justify-between text-[#16A36A]">
                <span>Refundable security deposit</span>
                <span className="font-bold">{formatCurrency(pricing.securityDeposit)}</span>
              </div>
              <div className="flex justify-between border-t border-[#EFE9D5] pt-3 text-base font-extrabold text-[#1C1917]">
                <span>Total Due Today</span>
                <span>{formatCurrency(pricing.totalPayment)}</span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleRequestRent}
                disabled={daysCount <= 0 || !availability.available}
                className="w-full rounded-2xl bg-[#FACC15] py-3.5 text-sm font-extrabold text-[#1C1917] shadow-sm transition hover:bg-[#EAB308] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Request to Rent
              </button>
              <button
                type="button"
                onClick={openChat}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#EFE9D5] py-3 text-sm font-bold text-[#1C1917] transition hover:border-[#EAB308] hover:bg-[#FEFCE8]"
              >
                <MessageSquare className="h-4 w-4 text-[#CA8A04]" />
                Chat with Owner
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Modal */}
      {chatOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-md">
          <div className="flex h-[480px] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-[#EFE9D5] bg-white shadow-float">
            <div className="flex items-center justify-between border-b border-[#EFE9D5] bg-[#FEFCE8] px-5 py-4">
              <div>
                <p className="text-sm font-extrabold text-[#1C1917]">
                  Chat with {product.owner?.full_name}
                </p>
                <p className="truncate text-xs text-[#6B6559]">{product.title}</p>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#6B6559]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 ? (
                <p className="py-12 text-center text-xs text-[#6B6559]">
                  Ask about accessories, pickup timing, or condition before booking.
                </p>
              ) : (
                messages.map((m) => {
                  const isMine = m.sender_id === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm ${
                          isMine
                            ? 'bg-[#FACC15] font-semibold text-[#1C1917]'
                            : 'bg-[#FEFCE8] text-[#1C1917]'
                        }`}
                      >
                        {m.body}
                      </div>
                      <span className="mt-1 text-[10px] text-[#6B6559]">
                        {formatDateTime(m.created_at)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="flex gap-2 border-t border-[#EFE9D5] p-3"
            >
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 rounded-2xl border border-[#EFE9D5] px-3.5 py-2 text-sm outline-none focus:border-[#EAB308]"
              />
              <button
                type="submit"
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FACC15] text-[#1C1917] hover:bg-[#EAB308]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
