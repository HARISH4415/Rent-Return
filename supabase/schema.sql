-- ============================================================================
-- Rent & Return — Peer-to-Peer Rental Marketplace Schema
-- Supabase PostgreSQL Migration + Indexes + Triggers + RLS Policies
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Helper trigger function for automatic updated_at timestamps
-- ----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  phone text default '',
  avatar_url text default '',
  bio text default '',
  city text default 'Austin, TX',
  latitude double precision default 30.2672,
  longitude double precision default -97.7431,
  role text not null default 'member' check (role in ('member', 'admin')),
  email_verified boolean not null default false,
  phone_verified boolean not null default false,
  identity_verified boolean not null default false,
  saved_addresses jsonb not null default '[]'::jsonb,
  payment_methods jsonb not null default '[]'::jsonb,
  notification_prefs jsonb not null default '{"bookingUpdates": true, "messages": true, "promotions": false}'::jsonb,
  wallet_balance numeric(10, 2) not null default 0.00,
  rating numeric(3, 2) not null default 5.00,
  total_reviews integer not null default 0,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_city on public.profiles(city);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Auto-create profile when user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, email_verified)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    new.email_confirmed_at is not null
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  icon text not null default 'Package',
  description text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_slug on public.categories(slug);

-- ----------------------------------------------------------------------------
-- 3. PRODUCTS
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  title text not null,
  description text not null,
  condition text not null check (condition in ('Like New', 'Excellent', 'Good', 'Fair')),
  price_per_day numeric(10, 2) not null check (price_per_day > 0),
  security_deposit numeric(10, 2) not null default 0 check (security_deposit >= 0),
  location text not null,
  latitude double precision default 30.2672,
  longitude double precision default -97.7431,
  images text[] not null default '{}',
  status text not null default 'active' check (status in ('active', 'booked', 'inactive', 'removed')),
  unavailable_dates date[] not null default '{}',
  rating numeric(3, 2) not null default 0.00,
  review_count integer not null default 0,
  rental_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_owner_id on public.products(owner_id);
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_status on public.products(status);
create index if not exists idx_products_price on public.products(price_per_day);
create index if not exists idx_products_created_at on public.products(created_at desc);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 4. RENTAL BOOKINGS
-- ----------------------------------------------------------------------------
create table if not exists public.rental_bookings (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  borrower_id uuid not null references public.profiles(id) on delete cascade,
  lender_id uuid not null references public.profiles(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  days_count integer not null check (days_count > 0),
  rental_cost numeric(10, 2) not null check (rental_cost >= 0),
  security_deposit numeric(10, 2) not null default 0 check (security_deposit >= 0),
  platform_fee numeric(10, 2) not null default 0 check (platform_fee >= 0),
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'active', 'return_pending', 'completed', 'cancelled', 'disputed')
  ),
  cancellation_reason text default '',
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_booking_dates check (end_date >= start_date),
  constraint chk_borrower_not_lender check (borrower_id <> lender_id)
);

create index if not exists idx_bookings_product_dates on public.rental_bookings(product_id, start_date, end_date);
create index if not exists idx_bookings_borrower on public.rental_bookings(borrower_id, status);
create index if not exists idx_bookings_lender on public.rental_bookings(lender_id, status);

create trigger trg_bookings_updated_at
  before update on public.rental_bookings
  for each row execute function public.handle_updated_at();

-- Prevent overlapping bookings on the same product for non-cancelled bookings
create or replace function public.prevent_overlapping_bookings()
returns trigger
language plpgsql
as $$
begin
  if new.status in ('pending', 'confirmed', 'active', 'return_pending', 'disputed') then
    if exists (
      select 1
      from public.rental_bookings rb
      where rb.product_id = new.product_id
        and rb.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid)
        and rb.status in ('pending', 'confirmed', 'active', 'return_pending', 'disputed')
        and daterange(rb.start_date, rb.end_date, '[]') && daterange(new.start_date, new.end_date, '[]')
    ) then
      raise exception 'Selected dates overlap with an existing booking for this item.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_prevent_booking_overlap
  before insert or update on public.rental_bookings
  for each row execute function public.prevent_overlapping_bookings();

-- ----------------------------------------------------------------------------
-- 5. PAYMENTS
-- ----------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.rental_bookings(id) on delete set null,
  payer_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid references public.profiles(id) on delete set null,
  amount numeric(10, 2) not null check (amount >= 0),
  platform_fee numeric(10, 2) not null default 0,
  type text not null check (type in ('rental_payment', 'lender_payout', 'withdrawal', 'deposit_refund', 'fee')),
  payment_method text not null default 'card',
  status text not null default 'completed' check (status in ('pending', 'completed', 'failed', 'refunded')),
  transaction_ref text not null default ('TXN-' || substr(gen_random_uuid()::text, 1, 8)),
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_payer on public.payments(payer_id, created_at desc);
create index if not exists idx_payments_recipient on public.payments(recipient_id, created_at desc);
create index if not exists idx_payments_booking on public.payments(booking_id);

-- ----------------------------------------------------------------------------
-- 6. SECURITY DEPOSITS
-- ----------------------------------------------------------------------------
create table if not exists public.security_deposits (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.rental_bookings(id) on delete cascade,
  borrower_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(10, 2) not null check (amount >= 0),
  status text not null default 'held' check (status in ('held', 'refunded', 'partially_refunded', 'forfeited')),
  refunded_amount numeric(10, 2) not null default 0,
  released_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_deposits_borrower on public.security_deposits(borrower_id, status);

-- ----------------------------------------------------------------------------
-- 7. RETURNS
-- ----------------------------------------------------------------------------
create table if not exists public.returns (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.rental_bookings(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  borrower_id uuid not null references public.profiles(id) on delete cascade,
  lender_id uuid not null references public.profiles(id) on delete cascade,
  condition_status text not null default 'Good' check (condition_status in ('Like New', 'Good', 'Minor Wear', 'Damaged')),
  borrower_notes text default '',
  lender_notes text default '',
  before_photos text[] not null default '{}',
  after_photos text[] not null default '{}',
  return_timestamp timestamptz not null default now(),
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_returns_lender on public.returns(lender_id, approval_status);
create index if not exists idx_returns_borrower on public.returns(borrower_id, approval_status);

-- ----------------------------------------------------------------------------
-- 8. REVIEWS
-- ----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  booking_id uuid references public.rental_bookings(id) on delete set null,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewee_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product on public.reviews(product_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 9. WISHLISTS
-- ----------------------------------------------------------------------------
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists idx_wishlists_user on public.wishlists(user_id);

-- ----------------------------------------------------------------------------
-- 10. NOTIFICATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'system' check (type in ('booking', 'return', 'payment', 'message', 'dispute', 'system')),
  is_read boolean not null default false,
  link text default '/',
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id, is_read, created_at desc);

-- ----------------------------------------------------------------------------
-- 11. MESSAGES
-- ----------------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  booking_id uuid references public.rental_bookings(id) on delete set null,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_participants on public.messages(sender_id, recipient_id, created_at);
create index if not exists idx_messages_product on public.messages(product_id);

-- ----------------------------------------------------------------------------
-- 12. DISPUTES
-- ----------------------------------------------------------------------------
create table if not exists public.disputes (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.rental_bookings(id) on delete cascade,
  return_id uuid references public.returns(id) on delete set null,
  raised_by uuid not null references public.profiles(id) on delete cascade,
  against_user uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  description text not null,
  evidence_photos text[] not null default '{}',
  status text not null default 'open' check (status in ('open', 'under_review', 'resolved_refund', 'resolved_forfeit', 'dismissed')),
  resolution_notes text default '',
  resolved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_disputes_status on public.disputes(status, created_at desc);

create trigger trg_disputes_updated_at
  before update on public.disputes
  for each row execute function public.handle_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.rental_bookings enable row level security;
alter table public.payments enable row level security;
alter table public.security_deposits enable row level security;
alter table public.returns enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlists enable row level security;
alter table public.notifications enable row level security;
alter table public.messages enable row level security;
alter table public.disputes enable row level security;

-- Profiles
create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id or public.is_admin());

-- Categories
create policy "Categories are publicly readable"
  on public.categories for select using (true);
create policy "Admins manage categories"
  on public.categories for all using (public.is_admin());

-- Products
create policy "Active products are viewable by everyone"
  on public.products for select using (status <> 'removed' or owner_id = auth.uid() or public.is_admin());
create policy "Authenticated users can insert products"
  on public.products for insert with check (auth.uid() = owner_id);
create policy "Owners or admins can update products"
  on public.products for update using (auth.uid() = owner_id or public.is_admin());
create policy "Owners or admins can delete products"
  on public.products for delete using (auth.uid() = owner_id or public.is_admin());

-- Rental Bookings
create policy "Participants and admins can view bookings"
  on public.rental_bookings for select
  using (auth.uid() = borrower_id or auth.uid() = lender_id or public.is_admin());
create policy "Authenticated borrowers can create bookings"
  on public.rental_bookings for insert
  with check (auth.uid() = borrower_id and auth.uid() <> lender_id);
create policy "Participants and admins can update bookings"
  on public.rental_bookings for update
  using (auth.uid() = borrower_id or auth.uid() = lender_id or public.is_admin());

-- Payments
create policy "Users can view their own payments"
  on public.payments for select
  using (auth.uid() = payer_id or auth.uid() = recipient_id or public.is_admin());
create policy "Authenticated users can record payments"
  on public.payments for insert
  with check (auth.uid() = payer_id or public.is_admin());

-- Security Deposits
create policy "Deposit viewable by borrower, booking lender, or admin"
  on public.security_deposits for select
  using (
    auth.uid() = borrower_id
    or public.is_admin()
    or exists (
      select 1 from public.rental_bookings rb
      where rb.id = booking_id and rb.lender_id = auth.uid()
    )
  );
create policy "Borrowers can create deposit holds"
  on public.security_deposits for insert
  with check (auth.uid() = borrower_id);
create policy "Lenders or admins can update deposit status"
  on public.security_deposits for update
  using (
    public.is_admin()
    or exists (
      select 1 from public.rental_bookings rb
      where rb.id = booking_id and rb.lender_id = auth.uid()
    )
  );

-- Returns
create policy "Participants and admins can view returns"
  on public.returns for select
  using (auth.uid() = borrower_id or auth.uid() = lender_id or public.is_admin());
create policy "Borrowers can submit returns"
  on public.returns for insert
  with check (auth.uid() = borrower_id);
create policy "Lenders and admins can update returns"
  on public.returns for update
  using (auth.uid() = lender_id or public.is_admin());

-- Reviews
create policy "Reviews are publicly readable"
  on public.reviews for select using (true);
create policy "Authenticated users can write reviews"
  on public.reviews for insert with check (auth.uid() = reviewer_id);

-- Wishlists
create policy "Users manage own wishlists"
  on public.wishlists for all using (auth.uid() = user_id);

-- Notifications
create policy "Users manage own notifications"
  on public.notifications for all using (auth.uid() = user_id or public.is_admin());

-- Messages
create policy "Participants can view messages"
  on public.messages for select
  using (auth.uid() = sender_id or auth.uid() = recipient_id or public.is_admin());
create policy "Authenticated users can send messages"
  on public.messages for insert
  with check (auth.uid() = sender_id);
create policy "Recipients can mark messages read"
  on public.messages for update
  using (auth.uid() = recipient_id);

-- Disputes
create policy "Participants and admins can view disputes"
  on public.disputes for select
  using (auth.uid() = raised_by or auth.uid() = against_user or public.is_admin());
create policy "Participants can raise disputes"
  on public.disputes for insert
  with check (auth.uid() = raised_by);
create policy "Admins can update disputes"
  on public.disputes for update
  using (public.is_admin());

-- ============================================================================
-- STORAGE BUCKETS (Product Photos & Return Condition Photos)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('marketplace-media', 'marketplace-media', true)
on conflict (id) do nothing;

create policy "Public read access for marketplace media"
  on storage.objects for select
  using (bucket_id = 'marketplace-media');

create policy "Authenticated users can upload marketplace media"
  on storage.objects for insert
  with check (bucket_id = 'marketplace-media' and auth.role() = 'authenticated');

create policy "Users can delete own marketplace media"
  on storage.objects for delete
  using (bucket_id = 'marketplace-media' and auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================================================
-- INITIAL CATEGORY SEED
-- ============================================================================
insert into public.categories (name, slug, icon, description) values
  ('Cameras & Photo', 'cameras-photo', 'Camera', 'DSLR bodies, cinema lenses, gimbals, and studio lighting'),
  ('Power Tools', 'power-tools', 'Wrench', 'Cordless drills, miter saws, pressure washers, and workshop gear'),
  ('Outdoor & Camping', 'outdoor-camping', 'Tent', 'Tents, kayaks, portable power stations, and hiking kits'),
  ('Audio & DJ', 'audio-dj', 'Headphones', 'PA speakers, MIDI controllers, studio mics, and mixers'),
  ('Gaming & VR', 'gaming-vr', 'Gamepad2', 'VR headsets, consoles, projectors, and racing rigs'),
  ('Party & Events', 'party-events', 'Sparkles', '4K projectors, canopies, tables, and photo booths'),
  ('Bikes & Mobility', 'bikes-mobility', 'Bike', 'Electric bikes, cargo bikes, and roof racks'),
  ('Home & Kitchen', 'home-kitchen', 'Coffee', 'Espresso machines, carpet cleaners, and stand mixers')
on conflict (slug) do nothing;
