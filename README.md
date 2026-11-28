# Rent & Return — Borrow First, Buy Later

A modern, full-screen responsive peer-to-peer rental marketplace built with **React**, **Vite**, **Tailwind CSS**, **shadcn/ui** (Radix UI), **mapcn / MapLibre GL**, **React Router**, **Lucide Icons**, **Recharts**, **React Hot Toast**, and **Supabase** — priced in **Indian Rupees (`₹` / `INR`)**.

## Key Capabilities

- **Role-Specific Borrower / Lender Switcher**: One unified account switches dynamically between **Borrower** and **Lender** views, filtering navigation links, sidebar tools, return queues, wallet metrics, and landing page showcases to show only what is relevant to the active role.
- **Interactive Vector Maps (`@mapcn/map`)**: Powered by `maplibre-gl` with custom `₹/day` price markers, clickable item popups, zoom/compass/locate controls, and optional Google Maps embed support (`VITE_GOOGLE_MAPS_API_KEY`).
- **Custom shadcn / Radix UI Controls**: Rounded purple-themed dropdown selectors (`Select`), responsive pill navigation, interactive before/after photo comparison slider, and live listing card preview.
- **INR (`₹`) Formatting & Escrow Workflow**: All daily rental rates, 8% platform fees, refundable security deposits, wallet balances, and transaction ledgers use `en-IN` (`₹`) formatting with date-overlap prevention.
- **Smart Gear Finder**: Built-in local semantic gear matcher (`src/services/aiService.js`) with zero external API keys required.

## Pages (11 Complete Workflows)

1. **Landing Page** (`/`) — Full-width Bento Hero with static hover-zoom spotlight cards, search dock with custom category dropdown, AI Gear Concierge modal, curated categories, 3-step workflow, role-specific Borrower/Lender Bento showcases, and testimonials.
2. **Explore Gear** (`/explore`) — Search, category pill strip, INR price range slider (`₹300`–`₹6,000/day`), rental date availability filter, distance indicator, wishlist toggle, custom sort dropdown, and interactive `@mapcn/map` view across 12 seeded items (including Cameras, Power Tools, Outdoor, Audio/DJ, Gaming/PS5/Switch/Sim Racing, Events, E-Bikes, and Kitchen).
3. **Product Details** (`/products/:id`) — Multi-photo gallery, owner trust & ID verification badges, reserved date display with live overlap validation, dynamic INR cost breakdown, neighborhood map, peer reviews, and real-time owner chat.
4. **List an Item** (`/list-item`) — 5-step wizard with photo upload, INR pricing & deposit setup, unavailable date blocking, and a real-time live Borrower Card preview.
5. **Booking & Checkout** (`/booking/:productId`) — Rental timeline, payment method selection, dynamic cost + 8% fee + refundable deposit calculation, and instant reservation.
6. **My Rentals** (`/my-rentals`) — Borrower dashboard with lifecycle progress bars, return deadlines, booking cancellation, and after-rental condition photo submission.
7. **My Listings** (`/my-listings`) — Lender KPI grid, incoming booking request approval/handover controls, and listing edit/pause/delete actions.
8. **Return Management** (`/returns`) — Role-filtered return queue featuring side-by-side and interactive slider before-and-after photo inspection, 1-click deposit refund release, and dispute reporting.
9. **Wallet & Earnings** (`/wallet`) — Role-adapted wallet summary (`Payments & Security Deposits` for Borrowers, `Wallet & Earnings` with Payout Velocity chart and withdrawals for Lenders), saved payment methods, and transaction ledger.
10. **Profile & Settings** (`/profile`) — Tabbed profile studio covering personal info, avatar upload, email/phone/ID verification, saved addresses, notification preferences, and peer messages inbox.
11. **Admin Dashboard** (`/admin`) — Dark obsidian moderation console (`#0B0816`) with Recharts booking & revenue charts, CSV report export, and user, listing, booking, return, payment, dispute, and policy controls.

## Project Structure

```text
src/
  assets/               # Custom Rent & Return brand logo (logo.png)
  components/
    ui/                 # shadcn/ui & mapcn components (button.jsx, select.jsx, map.jsx)
    Navbar.jsx
    Footer.jsx
    Sidebar.jsx
    ProductCard.jsx
    SearchBar.jsx
    CategoryCard.jsx
    BookingCard.jsx
    LocationMap.jsx
    GeminiAssistantModal.jsx
    AuthModal.jsx
    ProtectedRoute.jsx
  context/              # AuthContext (unified account + Borrower/Lender mode)
  data/                 # Seed categories, users, 12 products (INR), bookings, returns
  layouts/              # MainLayout, DashboardLayout, AdminLayout
  lib/                  # cn utility (utils.js)
  pages/                # All 11 application pages
  services/             # supabase, authService, productService, bookingService, paymentService, aiService
  utils/                # INR formatters, pricing calculator, date helpers
supabase/
  schema.sql            # 12 PostgreSQL tables, overlap trigger, storage & RLS policies
```

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Optional Supabase & Google Maps Configuration

1. Copy `.env.example` to `.env`:
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` for live Supabase Postgres, Auth, and Storage.
   - `VITE_GOOGLE_MAPS_API_KEY` if you want embedded Google Maps instead of the built-in `mapcn` / MapLibre GL vector map.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor to create all 12 tables, overlap-prevention triggers, indexes, storage bucket, and RLS policies.
3. Without `.env`, the app runs out-of-the-box using a persistent `localStorage` engine (`rent_and_return_db_inr_v3`) and built-in demo accounts (`elena@rentandreturn.app`, `marcus@rentandreturn.app`, `priya@rentandreturn.app`, and `admin@rentandreturn.app`).
