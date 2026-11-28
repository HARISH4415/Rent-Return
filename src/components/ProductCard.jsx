import { Heart, MapPin, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { wishlistIds, toggleWishlist } = useAuth();
  const isSaved = wishlistIds.includes(product.id);
  const coverImage = product.images?.[0] || FALLBACK_PRODUCT_IMAGE;

  return (
    <div className="group flex flex-col overflow-hidden rounded-3xl border border-[#EAE6F2] bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-[#7C3AED]/35 hover:shadow-card-hover">
      {/* Image Stage */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F8F7FC]">
        <Link to={`/products/${product.id}`} className="block h-full w-full">
          <img
            src={coverImage}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
            }}
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#19152B]/65 via-[#19152B]/20 to-transparent" />
        </Link>

        {/* Top badges */}
        <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#19152B] shadow-sm backdrop-blur-sm">
            {product.condition}
          </span>
          {product.status === 'booked' && (
            <span className="rounded-full bg-[#F2A93B] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              Booked
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all ${
            isSaved
              ? 'scale-105 border-[#5420A8] bg-[#5420A8] text-white shadow-md'
              : 'border-white/60 bg-white/85 text-[#19152B] hover:scale-105 hover:bg-white hover:text-[#5420A8]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom image overlay info */}
        <div className="pointer-events-none absolute inset-x-3.5 bottom-3 flex items-center justify-between text-xs text-white">
          <span className="inline-flex items-center gap-1 font-medium drop-shadow">
            <MapPin className="h-3.5 w-3.5 text-violet-200" />
            <span className="max-w-[140px] truncate">{product.location}</span>
          </span>
          {product.distanceMiles != null && (
            <span className="rounded-full bg-black/40 px-2 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
              {product.distanceMiles} mi
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded-full bg-[#EFE9FA] px-2.5 py-0.5 text-[11px] font-bold text-[#5420A8]">
            {product.category?.name || 'Gear'}
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-[#19152B]">
            <Star className="h-3.5 w-3.5 fill-[#F2A93B] text-[#F2A93B]" />
            {Number(product.rating || 4.9).toFixed(1)}
            <span className="font-normal text-[#77738A]">({product.review_count || 0})</span>
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-2.5 line-clamp-2 text-[16px] font-extrabold leading-snug text-[#19152B] transition group-hover:text-[#5420A8]"
        >
          {product.title}
        </Link>

        <div className="mt-auto flex items-center justify-between border-t border-[#EAE6F2] pt-4 mt-4">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold tabular-nums text-[#19152B]">
              {formatCurrency(product.price_per_day)}
            </span>
            <span className="text-xs font-medium text-[#77738A]">/ day</span>
          </div>

          <div className="flex items-center gap-2">
            <img
              src={
                product.owner?.avatar_url ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  product.owner?.full_name || 'Owner'
                )}&background=5420A8&color=fff`
              }
              alt=""
              className="h-6 w-6 rounded-full object-cover ring-1 ring-[#EAE6F2]"
            />
            <span className="max-w-[80px] truncate text-xs font-semibold text-[#77738A]">
              {product.owner?.full_name?.split(' ')[0] || 'Owner'}
            </span>
            {product.owner?.identity_verified && (
              <ShieldCheck className="h-3.5 w-3.5 text-[#16A36A]" title="ID Verified Owner" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
