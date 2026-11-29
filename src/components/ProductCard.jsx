import { Heart, MapPin, ShieldCheck, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FALLBACK_PRODUCT_IMAGE, formatCurrency } from '../utils/formatters';

export default function ProductCard({ product }) {
  const { wishlistIds, toggleWishlist } = useAuth();
  const isSaved = wishlistIds.includes(product.id);
  const coverImage = product.images?.[0] || FALLBACK_PRODUCT_IMAGE;

  return (
    <div className="group flex flex-col overflow-hidden rounded-3xl border border-[#EFE9D5] bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-[#EAB308] hover:shadow-card-hover">
      {/* Image Stage */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#FEFCE8]">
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
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1C1917]/65 via-[#1C1917]/20 to-transparent" />
        </Link>

        {/* Top badges */}
        <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1C1917] shadow-sm backdrop-blur-sm">
            {product.condition}
          </span>
          {product.status === 'booked' && (
            <span className="rounded-full bg-[#FACC15] px-2.5 py-1 text-[11px] font-bold text-[#1C1917] shadow-sm">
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
              ? 'scale-105 border-[#EAB308] bg-[#FACC15] text-[#1C1917] shadow-md'
              : 'border-white/60 bg-white/90 text-[#1C1917] hover:scale-105 hover:bg-[#FEF9C3]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom image overlay info */}
        <div className="pointer-events-none absolute inset-x-3.5 bottom-3 flex items-center justify-between text-xs text-white">
          <span className="inline-flex items-center gap-1 font-medium drop-shadow">
            <MapPin className="h-3.5 w-3.5 text-[#FDE047]" />
            <span className="max-w-[140px] truncate">{product.location}</span>
          </span>
          {product.distanceMiles != null && (
            <span className="rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
              {product.distanceMiles} mi
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-bold text-[#A16207]">
            {product.category?.name || 'Gear'}
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-[#1C1917]">
            <Star className="h-3.5 w-3.5 fill-[#EAB308] text-[#EAB308]" />
            {Number(product.rating || 4.9).toFixed(1)}
            <span className="font-normal text-[#6B6559]">({product.review_count || 0})</span>
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-2.5 line-clamp-2 text-[16px] font-extrabold leading-snug text-[#1C1917] transition group-hover:text-[#B45309]"
        >
          {product.title}
        </Link>

        <div className="mt-auto mt-4 flex items-center justify-between border-t border-[#EFE9D5] pt-4">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold tabular-nums text-[#1C1917]">
              {formatCurrency(product.price_per_day)}
            </span>
            <span className="text-xs font-medium text-[#6B6559]">/ day</span>
          </div>

          <div className="flex items-center gap-2">
            <img
              src={
                product.owner?.avatar_url ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  product.owner?.full_name || 'Owner'
                )}&background=FACC15&color=1C1917`
              }
              alt=""
              className="h-6 w-6 rounded-full object-cover ring-1 ring-[#EFE9D5]"
            />
            <span className="max-w-[80px] truncate text-xs font-semibold text-[#6B6559]">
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
