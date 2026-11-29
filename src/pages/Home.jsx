import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  IndianRupee,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import CategoryCard from '../components/CategoryCard';
import GeminiAssistantModal from '../components/GeminiAssistantModal';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import { useAuth } from '../context/AuthContext';
import { fetchCategories, fetchProducts } from '../services/productService';

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: CalendarCheck,
    title: 'Discover & Reserve Nearby',
    description:
      'Filter verified neighborhood gear by pickup distance, daily rate, and live date availability.',
  },
  {
    step: '02',
    icon: ShieldCheck,
    title: 'Borrow with Escrow Protection',
    description:
      'Pick up locally and test the gear before ever committing to retail price. Deposits stay safe in escrow.',
  },
  {
    step: '03',
    icon: RotateCcw,
    title: 'Snap Photo, Return & Refund',
    description:
      'Submit quick return condition photos on drop-off and receive an instant full security deposit refund.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Hannah Kim',
    role: 'Freelance Videographer',
    quote:
      'Renting a Sony GM II lens for a 3-day commercial shoot saved me ₹1,75,000 and proved which lens to buy later.',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=160&q=80',
  },
  {
    name: 'Devon Brooks',
    role: 'Homeowner & DIYer',
    quote:
      'Borrowed a DeWalt 5-tool kit for ₹950/day instead of spending ₹48,000 on tools I would only use twice.',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=80',
  },
  {
    name: 'Sofia Alvarez',
    role: 'Lender • 18 Rentals',
    quote:
      'My camping tent and EcoFlow station paid for themselves in two months of weekend neighborhood bookings.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
  },
];

export default function Home() {
  const { user, activeMode } = useAuth();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [aiOpen, setAiOpen] = useState(false);
  const showBorrowerCard = !user || activeMode === 'borrower';
  const showLenderCard = !user || activeMode === 'lender';

  useEffect(() => {
    Promise.all([fetchCategories(), fetchProducts()]).then(([cats, prods]) => {
      setCategories(cats);
      setProducts(prods);
    });
  }, []);

  const featuredProducts = products.slice(0, 6);

  return (
    <div>
      {/* Architectural Bento Hero */}
      <section className="relative overflow-hidden border-b border-[#EFE9D5] bg-white">
        <div className="dot-pattern pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto w-full max-w-[1600px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy & Search Dock */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FDE047] bg-[#FEF9C3] px-4 py-1.5 text-xs font-bold text-[#1C1917] shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#CA8A04]" />
                Borrow First, Buy Later &bull; Peer-to-Peer Rental Network
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#1C1917] sm:text-5xl lg:text-[58px] lg:leading-[1.06]">
                Rent, Borrow and Return with{' '}
                <span className="text-[#EAB308]">
                  Ease.
                </span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#6B6559] sm:text-lg">
                Skip expensive impulse purchases. Rent professional cameras, PS5 consoles, power tools, and outdoor gear from verified neighbors or earn money by renting out your unused items safely.
              </p>

              <div className="mt-8">
                <SearchBar categories={categories} />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAiOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-bold text-[#FACC15] shadow-sm transition hover:bg-[#EAB308] hover:text-[#1C1917]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Try AI Gear Concierge
                </button>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE9D5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1917]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#16A36A]" />
                  ID-Verified Owners
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE9D5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1917]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#CA8A04]" />
                  Refundable Escrow Deposits
                </span>
              </div>
            </div>

            {/* Right Bento Showcase Grid (Static Non-Navigating Showcase with Hover Zoom) */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-2 gap-4 select-none">
                <div className="group relative col-span-2 overflow-hidden rounded-3xl border border-[#EFE9D5] bg-[#1C1917] shadow-card-hover transition duration-300 hover:-translate-y-1">
                  <img
                    src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80"
                    alt="Sony Alpha a7 IV"
                    className="h-52 w-full object-cover opacity-90 transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917] via-[#1C1917]/25 to-transparent" />
                  <div className="absolute left-4 top-4 rounded-full bg-[#FEF9C3] px-3 py-1 text-[11px] font-extrabold text-[#1C1917] shadow-sm">
                    Save 97% vs Buying
                  </div>
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-white">
                    <div>
                      <p className="text-xs font-semibold text-[#FDE047]">Cameras &amp; Photo</p>
                      <p className="text-base font-extrabold">Sony Alpha a7 IV + GM II</p>
                    </div>
                    <span className="rounded-2xl bg-[#FACC15] px-3 py-1.5 text-sm font-extrabold tabular-nums text-[#1C1917]">
                      ₹2,400/day
                    </span>
                  </div>
                </div>

                <div className="group relative overflow-hidden rounded-3xl border border-[#EFE9D5] bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover">
                  <img
                    src="https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80"
                    alt="DeWalt Kit"
                    className="h-36 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="p-3.5">
                    <p className="truncate text-xs font-extrabold text-[#1C1917]">DeWalt 5-Tool Kit</p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#B45309]">₹950/day</span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1C1917]">
                        <Star className="h-3 w-3 fill-[#EAB308] text-[#EAB308]" /> 4.9
                      </span>
                    </div>
                  </div>
                </div>

                <div className="group relative overflow-hidden rounded-3xl border border-[#EFE9D5] bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover">
                  <img
                    src="https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=600&q=80"
                    alt="Dome Tent + EcoFlow"
                    className="h-36 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="p-3.5">
                    <p className="truncate text-xs font-extrabold text-[#1C1917]">Tent + EcoFlow</p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#B45309]">₹1,200/day</span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#6B6559]">
                        <MapPin className="h-3 w-3 text-[#CA8A04]" /> 1.3 mi
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust & Savings Strip */}
          <div className="mt-12 grid grid-cols-2 gap-4 rounded-3xl border border-[#FDE047] bg-[#FEFCE8] p-5 sm:grid-cols-4">
            <div>
              <p className="text-2xl font-extrabold tabular-nums text-[#B45309]">82%</p>
              <p className="text-xs font-semibold text-[#6B6559]">Avg savings vs buying retail</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold tabular-nums text-[#1C1917]">4.93★</p>
              <p className="text-xs font-semibold text-[#6B6559]">Verified community rating</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold tabular-nums text-[#16A36A]">100%</p>
              <p className="text-xs font-semibold text-[#6B6559]">Escrow deposit protection</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold tabular-nums text-[#1C1917]">2.1 mi</p>
              <p className="text-xs font-semibold text-[#6B6559]">Avg neighborhood pickup</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto w-full max-w-[1600px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#CA8A04]">
              Curated Categories
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1C1917] sm:text-3xl">
              Popular Rental Categories
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EFE9D5] bg-white px-4 py-2 text-xs font-bold text-[#1C1917] shadow-sm transition hover:border-[#EAB308] hover:bg-[#FEF9C3]"
          >
            Browse Full Catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              itemCount={products.filter((p) => p.category_id === cat.id).length}
            />
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto w-full max-w-[1600px] px-4 pb-16 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#CA8A04]">
              Ready for Pickup
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1C1917] sm:text-3xl">
              Featured Gear Near You
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B45309] hover:underline"
          >
            See all {products.length} items <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-[#EFE9D5] bg-white py-16">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#CA8A04]">
              3-Step Rental Flow
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1C1917] sm:text-3xl">
              How Rent &amp; Return Works
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-3xl border border-[#EFE9D5] bg-[#FEFCE8] p-7 transition hover:border-[#EAB308]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FACC15] text-[#1C1917] shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-2xl font-extrabold text-[#CA8A04]/35">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-extrabold text-[#1C1917]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B6559]">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Role-Specific Full-Width Bento Showcase */}
      <section className="mx-auto w-full max-w-[1600px] px-4 py-16 sm:px-6 lg:px-10">
        {showBorrowerCard && showLenderCard ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-3xl border border-[#EFE9D5] bg-white p-8 shadow-card sm:p-10">
              <div>
                <span className="inline-flex rounded-full bg-[#FEF9C3] px-3.5 py-1 text-xs font-extrabold text-[#A16207]">
                  For Borrowers
                </span>
                <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-[#1C1917] sm:text-3xl">
                  Borrow first, buy only when you love it.
                </h3>
                <ul className="mt-6 space-y-3.5 text-sm text-[#6B6559]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
                    Access flagship gear for a fraction of retail price.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
                    Live overlap-protected calendars prevent double bookings.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
                    Security deposits refund automatically upon approved return.
                  </li>
                </ul>
              </div>
              <Link
                to="/explore"
                className="mt-8 inline-flex w-fit items-center gap-2 rounded-2xl bg-[#FACC15] px-6 py-3 text-sm font-extrabold text-[#1C1917] transition hover:bg-[#EAB308]"
              >
                Start Exploring <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#FDE047] bg-[#FEF9C3] p-8 text-[#1C1917] shadow-card sm:p-10">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#A16207]">
                  <IndianRupee className="h-3.5 w-3.5" />
                  For Lenders
                </span>
                <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-[#1C1917] sm:text-3xl">
                  Turn idle equipment into reliable monthly payouts.
                </h3>
                <ul className="mt-6 space-y-3.5 text-sm text-[#1C1917]/80">
                  <li className="flex items-start gap-2.5">
                    <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
                    Set custom daily rates, deposits, and blocked calendar dates.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
                    Before-and-after photo inspection protects every handoff.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
                    One unified account lets you both borrow and lend effortlessly.
                  </li>
                </ul>
              </div>
              <Link
                to="/list-item"
                className="mt-8 inline-flex w-fit items-center gap-2 rounded-2xl bg-[#1C1917] px-6 py-3 text-sm font-extrabold text-[#FACC15] transition hover:bg-[#EAB308] hover:text-[#1C1917]"
              >
                List Your First Item <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : showBorrowerCard ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-3xl border border-[#EFE9D5] bg-white p-8 shadow-card sm:p-10 lg:col-span-7">
              <div>
                <span className="inline-flex rounded-full bg-[#FEF9C3] px-3.5 py-1 text-xs font-extrabold text-[#A16207]">
                  Borrower Mode Active
                </span>
                <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-4xl">
                  Borrow first, buy only when you love it.
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6B6559] sm:text-base">
                  Skip expensive upfront purchases. Test flagship cameras, PS5 consoles, power tools, and camping kits from verified neighbors before deciding to buy.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#EFE9D5] bg-[#FEFCE8] p-4">
                    <CheckCircle2 className="h-5 w-5 text-[#16A36A]" />
                    <p className="mt-2 text-xs font-extrabold text-[#1C1917]">Fraction of Retail</p>
                    <p className="mt-1 text-xs text-[#6B6559]">Pay only for days used</p>
                  </div>
                  <div className="rounded-2xl border border-[#EFE9D5] bg-[#FEFCE8] p-4">
                    <CalendarCheck className="h-5 w-5 text-[#CA8A04]" />
                    <p className="mt-2 text-xs font-extrabold text-[#1C1917]">Zero Double-Booking</p>
                    <p className="mt-1 text-xs text-[#6B6559]">Live overlap protection</p>
                  </div>
                  <div className="rounded-2xl border border-[#EFE9D5] bg-[#FEFCE8] p-4">
                    <ShieldCheck className="h-5 w-5 text-[#CA8A04]" />
                    <p className="mt-2 text-xs font-extrabold text-[#1C1917]">Escrow Refunds</p>
                    <p className="mt-1 text-xs text-[#6B6559]">Auto-released on return</p>
                  </div>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#FACC15] px-6 py-3 text-sm font-extrabold text-[#1C1917] transition hover:bg-[#EAB308]"
                >
                  Start Exploring <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setAiOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#EFE9D5] bg-[#FEFCE8] px-5 py-3 text-sm font-bold text-[#1C1917] transition hover:border-[#EAB308] hover:bg-[#FEF9C3]"
                >
                  <Sparkles className="h-4 w-4 text-[#CA8A04]" />
                  Match Gear with AI
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#FDE047] bg-[#FEF9C3] p-8 text-[#1C1917] shadow-card sm:p-10 lg:col-span-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#A16207]">
                  Real Savings Snapshot
                </span>
                <h4 className="mt-4 text-xl font-extrabold">Borrow vs. Buy Retail</h4>
                <div className="mt-5 space-y-3">
                  {[
                    { name: 'Sony Alpha a7 IV + GM II', retail: '₹2,25,000', rent: '₹7,200 / 3d', saved: '97% saved' },
                    { name: 'Sony PlayStation 5 (PS5)', retail: '₹54,990', rent: '₹1,800 / 2d', saved: '97% saved' },
                    { name: 'DeWalt 5-Tool Combo', retail: '₹48,000', rent: '₹1,900 / 2d', saved: '96% saved' },
                  ].map((row) => (
                    <div
                      key={row.name}
                      className="flex items-center justify-between rounded-2xl border border-[#FDE68A] bg-white px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#1C1917]">{row.name}</p>
                        <p className="text-xs text-[#6B6559]">
                          Retail <span className="line-through">{row.retail}</span> &rarr;{' '}
                          <span className="font-bold text-[#16A36A]">{row.rent}</span>
                        </p>
                      </div>
                      <span className="rounded-full bg-[#FEF9C3] px-2.5 py-1 text-[11px] font-extrabold text-[#A16207]">
                        {row.saved}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-6 text-xs font-medium text-[#6B6559]">
                100% refundable security deposits held in escrow until return approval.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-3xl border border-[#FDE047] bg-[#FEF9C3] p-8 text-[#1C1917] shadow-card sm:p-10 lg:col-span-7">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-extrabold text-[#A16207]">
                  <IndianRupee className="h-3.5 w-3.5" />
                  Lender Mode Active
                </span>
                <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1C1917] sm:text-4xl">
                  Turn idle equipment into reliable monthly payouts.
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6B6559] sm:text-base">
                  Put your cameras, PS5 consoles, power tools, and outdoor gear to work when you are not using them — backed by verified IDs and photo inspections.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#FDE68A] bg-white p-4">
                    <TrendingUp className="h-5 w-5 text-[#16A36A]" />
                    <p className="mt-2 text-xs font-extrabold text-[#1C1917]">Custom Pricing</p>
                    <p className="mt-1 text-xs text-[#6B6559]">Set daily rate &amp; deposit</p>
                  </div>
                  <div className="rounded-2xl border border-[#FDE68A] bg-white p-4">
                    <ShieldCheck className="h-5 w-5 text-[#CA8A04]" />
                    <p className="mt-2 text-xs font-extrabold text-[#1C1917]">Photo Proof</p>
                    <p className="mt-1 text-xs text-[#6B6559]">Before &amp; after checks</p>
                  </div>
                  <div className="rounded-2xl border border-[#FDE68A] bg-white p-4">
                    <RotateCcw className="h-5 w-5 text-[#CA8A04]" />
                    <p className="mt-2 text-xs font-extrabold text-[#1C1917]">Instant Payouts</p>
                    <p className="mt-1 text-xs text-[#6B6559]">Released on return approval</p>
                  </div>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/list-item"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#1C1917] px-6 py-3 text-sm font-extrabold text-[#FACC15] transition hover:bg-[#EAB308] hover:text-[#1C1917]"
                >
                  List an Item <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/my-listings"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#EAB308] bg-white px-5 py-3 text-sm font-bold text-[#1C1917] transition hover:bg-[#FEFCE8]"
                >
                  Open Lender Dashboard
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#EFE9D5] bg-white p-8 shadow-card sm:p-10 lg:col-span-5">
              <div>
                <span className="inline-flex rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-bold text-[#A16207]">
                  Estimated Monthly Earnings
                </span>
                <h4 className="mt-4 text-xl font-extrabold text-[#1C1917]">
                  What Neighbors Earn Monthly
                </h4>
                <div className="mt-5 space-y-3">
                  {[
                    { name: 'Sony Alpha a7 IV + GM II', days: '8 days/mo', earn: '₹18,240/mo' },
                    { name: 'Pioneer DJ + QSC PA Kit', days: '5 days/mo', earn: '₹15,200/mo' },
                    { name: 'Sony PlayStation 5 (PS5)', days: '10 days/mo', earn: '₹8,550/mo' },
                  ].map((row) => (
                    <div
                      key={row.name}
                      className="flex items-center justify-between rounded-2xl border border-[#EFE9D5] bg-[#FEFCE8] px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-extrabold text-[#1C1917]">{row.name}</p>
                        <p className="text-xs text-[#6B6559]">{row.days} booked</p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold tabular-nums text-[#16A36A]">
                        {row.earn}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-6 text-xs text-[#6B6559]">
                Approve every booking request before pickup and track returns in one place.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Testimonials */}
      <section className="border-t border-[#EFE9D5] bg-white py-16">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#CA8A04]">
              Community Proof
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1C1917] sm:text-3xl">
              Trusted by Local Creators &amp; Neighbors
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-3xl border border-[#EFE9D5] bg-[#FEFCE8] p-6"
              >
                <div>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-[#EAB308] text-[#EAB308]" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#1C1917]">"{t.quote}"</p>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-[#EFE9D5] pt-4">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#1C1917]">{t.name}</p>
                    <p className="text-xs text-[#6B6559]">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <GeminiAssistantModal open={aiOpen} onClose={() => setAiOpen(false)} products={products} />
    </div>
  );
}
