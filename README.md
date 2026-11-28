# Rent & Return — Borrow First, Buy Later

A modern, responsive peer-to-peer rental marketplace built with **React**, **Vite**, **Tailwind CSS**, **React Router**, **Lucide Icons**, **Recharts**, **React Hot Toast**, and **Supabase**.

## Features

- **Unified Dual-Role Accounts**: Every user account can seamlessly switch between **Borrower** and **Lender** views.
- **11 Complete Interactive Pages**:
  1. **Landing Page** (`/`) — Hero search, AI Gear Finder, categories, How It Works, Borrower/Lender benefits, featured products, and testimonials.
  2. **Explore Items** (`/explore`) — Search, category sidebar, daily price range, date availability filter, distance sorting, wishlist saving, and Google Maps / neighborhood zone view.
  3. **Product Details** (`/products/:id`) — Multi-photo gallery, owner verification badges, live date overlap prevention, dynamic pricing calculator, peer reviews, and real-time owner chat.
  4. **List an Item** (`/list-item`) — 5-step listing creation and editing wizard with image uploads and blocked dates.
  5. **Booking & Checkout** (`/booking/:productId`) — Dynamic rental cost + 8% platform fee + refundable security deposit calculation and payment method selection.
  6. **My Rentals** (`/my-rentals`) — Borrower dashboard for ongoing, upcoming, and completed rentals, cancellation, and return submission with after-rental photos.
  7. **My Listings** (`/my-listings`) — Lender dashboard for KPI tracking, listing pause/edit/delete, and approving/declining booking requests.
  8. **Return Management** (`/returns`) — Side-by-side before-and-after photo inspection, return approval with automatic deposit refund, and dispute reporting.
  9. **Wallet & Earnings** (`/wallet`) — Available balance, pending earnings, held security deposits, withdrawals, payout methods, and transaction history.
  10. **Profile & Settings** (`/profile`) — Avatar upload, verification status, saved addresses, notification preferences, and messages inbox.
  11. **Admin Dashboard** (`/admin`) — Dark-themed moderation console with Recharts booking & revenue analytics, user/listing/booking/return/payment/dispute management, and CSV export.

## Local Development

```bash
npm install
npm run dev
```

## Supabase & API Configuration

1. Copy `.env.example` to `.env`:
   - `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` for live Supabase Postgres, Auth, and Storage.
   - `VITE_GOOGLE_MAPS_API_KEY` for embedded Google Maps location previews.
   - `VITE_GEMINI_FUNCTION_URL` pointing to your deployed Supabase Edge Function (`supabase/functions/gemini-recommend/index.ts`) with `GEMINI_API_KEY` stored as a server-side Supabase secret.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor to create all 12 tables, overlap-prevention triggers, indexes, storage bucket, and RLS policies.
3. Without `.env` keys, the app runs out-of-the-box with a persistent local database and built-in demo accounts (`elena@rentandreturn.app`, `marcus@rentandreturn.app`, `priya@rentandreturn.app`, and `admin@rentandreturn.app`).
