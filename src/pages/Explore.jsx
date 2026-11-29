import { useEffect, useState } from 'react';
import {
  Calendar,
  Heart,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import GeminiAssistantModal from '../components/GeminiAssistantModal';
import LocationMap from '../components/LocationMap';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '../context/AuthContext';
import { fetchCategories, fetchProducts } from '../services/productService';

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { wishlistIds } = useAuth();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const [filters, setFilters] = useState({
    query: searchParams.get('q') || '',
    category: searchParams.get('category') || 'all',
    location: searchParams.get('location') || '',
    minPrice: '',
    maxPrice: 5000,
    availableOnly: false,
    startDate: '',
    endDate: '',
    sort: 'popular',
    wishlistOnly: searchParams.get('wishlist') === 'true',
  });

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      query: searchParams.get('q') ?? prev.query,
      category: searchParams.get('category') ?? 'all',
      location: searchParams.get('location') ?? prev.location,
      wishlistOnly: searchParams.get('wishlist') === 'true',
    }));
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchProducts({
      query: filters.query,
      category: filters.category,
      location: filters.location,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      availableOnly: filters.availableOnly,
      startDate: filters.startDate,
      endDate: filters.endDate,
      sort: filters.sort,
    })
      .then((res) => {
        if (!active) return;
        const finalItems = filters.wishlistOnly
          ? res.filter((p) => wishlistIds.includes(p.id))
          : res;
        setProducts(finalItems);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [filters, wishlistIds]);

  const resetFilters = () => {
    setFilters({
      query: '',
      category: 'all',
      location: '',
      minPrice: '',
      maxPrice: 5000,
      availableOnly: false,
      startDate: '',
      endDate: '',
      sort: 'popular',
      wishlistOnly: false,
    });
    setSearchParams({});
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#CA8A04]">
            Neighborhood Marketplace
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#1C1917]">
            Explore Nearby Gear
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAiOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-bold text-[#FACC15] shadow-sm transition hover:bg-[#EAB308] hover:text-[#1C1917]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Concierge
          </button>

          <button
            type="button"
            onClick={() => setShowMap(!showMap)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              showMap
                ? 'border-[#EAB308] bg-[#FACC15] text-[#1C1917]'
                : 'border-[#EFE9D5] bg-white text-[#1C1917] hover:border-[#EAB308]'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            {showMap ? 'Hide Map' : 'Neighborhood Map'}
          </button>
        </div>
      </div>

      {/* Search Dock */}
      <div className="mt-6">
        <SearchBar
          categories={categories}
          initialQuery={filters.query}
          initialLocation={filters.location}
          initialCategory={filters.category}
          onSearch={({ query, location, category }) =>
            setFilters((prev) => ({ ...prev, query, location, category }))
          }
        />
      </div>

      {/* Quick Category Pill Strip */}
      <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setFilters((p) => ({ ...p, category: 'all' }))}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
            filters.category === 'all'
              ? 'bg-[#FACC15] text-[#1C1917] shadow-sm'
              : 'border border-[#EFE9D5] bg-white text-[#6B6559] hover:text-[#1C1917]'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => {
          const active = filters.category === cat.slug || filters.category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilters((p) => ({ ...p, category: cat.slug }))}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-[#FACC15] text-[#1C1917] shadow-sm'
                  : 'border border-[#EFE9D5] bg-white text-[#6B6559] hover:border-[#EAB308] hover:text-[#1C1917]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {showMap && (
        <div className="mt-6">
          <LocationMap
            locationLabel={filters.location || 'Austin, TX'}
            products={products}
            height="h-72"
          />
        </div>
      )}

      <div className="mt-8 flex flex-col gap-8 lg:flex-row">
        {/* Sidebar Filters */}
        <aside className="w-full shrink-0 lg:w-72">
          <div className="sticky top-24 rounded-3xl border border-[#EFE9D5] bg-white p-5 shadow-card">
            <div className="flex items-center justify-between border-b border-[#EFE9D5] pb-3.5">
              <span className="flex items-center gap-2 text-sm font-extrabold text-[#1C1917]">
                <SlidersHorizontal className="h-4 w-4 text-[#CA8A04]" />
                Refine Results
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            {/* Daily Budget */}
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B6559]">
                  Max Daily Rate
                </p>
                <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#A16207]">
                  ₹{Number(filters.maxPrice).toLocaleString('en-IN')}/d
                </span>
              </div>
              <input
                type="range"
                min={300}
                max={6000}
                step={100}
                value={filters.maxPrice}
                onChange={(e) => setFilters((p) => ({ ...p, maxPrice: Number(e.target.value) }))}
                className="mt-3 w-full accent-[#EAB308]"
              />
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Min ₹"
                  value={filters.minPrice}
                  onChange={(e) => setFilters((p) => ({ ...p, minPrice: e.target.value }))}
                  className="rounded-xl border border-[#EFE9D5] px-3 py-2 text-xs font-semibold outline-none focus:border-[#EAB308]"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Max ₹"
                  value={filters.maxPrice}
                  onChange={(e) => setFilters((p) => ({ ...p, maxPrice: e.target.value }))}
                  className="rounded-xl border border-[#EFE9D5] px-3 py-2 text-xs font-semibold outline-none focus:border-[#EAB308]"
                />
              </div>
            </div>

            {/* Date Availability */}
            <div className="mt-6 border-t border-[#EFE9D5] pt-5">
              <p className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#6B6559]">
                <Calendar className="h-3.5 w-3.5 text-[#CA8A04]" />
                Rental Window
              </p>
              <div className="space-y-2">
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters((p) => ({ ...p, startDate: e.target.value }))}
                  className="w-full rounded-xl border border-[#EFE9D5] px-3 py-2 text-xs font-medium outline-none focus:border-[#EAB308]"
                />
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters((p) => ({ ...p, endDate: e.target.value }))}
                  className="w-full rounded-xl border border-[#EFE9D5] px-3 py-2 text-xs font-medium outline-none focus:border-[#EAB308]"
                />
              </div>

              <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#1C1917]">
                <input
                  type="checkbox"
                  checked={filters.availableOnly}
                  onChange={(e) => setFilters((p) => ({ ...p, availableOnly: e.target.checked }))}
                  className="h-4 w-4 rounded accent-[#EAB308]"
                />
                Available right now only
              </label>

              <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#1C1917]">
                <input
                  type="checkbox"
                  checked={filters.wishlistOnly}
                  onChange={(e) => setFilters((p) => ({ ...p, wishlistOnly: e.target.checked }))}
                  className="h-4 w-4 rounded accent-[#EAB308]"
                />
                <Heart className="h-3.5 w-3.5 text-[#CA8A04]" />
                Wishlist ({wishlistIds.length})
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFE9D5] bg-white px-5 py-3 shadow-card">
            <span className="text-sm font-medium text-[#6B6559]">
              Showing <strong className="font-extrabold text-[#1C1917]">{products.length}</strong>{' '}
              verified listings
            </span>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#6B6559]">Sort:</span>
              <div className="w-44">
                <Select
                  value={filters.sort}
                  onValueChange={(val) => setFilters((p) => ({ ...p, sort: val }))}
                >
                  <SelectTrigger className="rounded-xl border border-[#EFE9D5] bg-[#FEFCE8] px-3 py-1.5 text-xs font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent align="end" className="w-48">
                    <SelectItem value="popular">Most Popular</SelectItem>
                    <SelectItem value="price_asc">Price: Low to High</SelectItem>
                    <SelectItem value="price_desc">Price: High to Low</SelectItem>
                    <SelectItem value="newest">Newest Arrivals</SelectItem>
                    <SelectItem value="nearest">Nearest Distance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-3xl border border-[#EFE9D5] bg-white"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-[#EFE9D5] bg-white p-14 text-center shadow-card">
              <p className="text-lg font-extrabold text-[#1C1917]">No matching gear found</p>
              <p className="mt-2 text-sm text-[#6B6559]">
                Try resetting your filters or raising the max daily rate.
              </p>
              <button
                onClick={resetFilters}
                className="mt-6 rounded-full bg-[#FACC15] px-6 py-2.5 text-sm font-extrabold text-[#1C1917] hover:bg-[#EAB308]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      <GeminiAssistantModal open={aiOpen} onClose={() => setAiOpen(false)} products={products} />
    </div>
  );
}
