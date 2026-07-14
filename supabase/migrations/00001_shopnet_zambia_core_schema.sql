
-- =============================================
-- SHOPNET ZAMBIA CORE SCHEMA
-- =============================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_cron";
CREATE EXTENSION IF NOT EXISTS "pg_net";

-- =============================================
-- ENUMS
-- =============================================
CREATE TYPE public.user_role AS ENUM ('visitor', 'user', 'moderator', 'admin', 'super_admin');
CREATE TYPE public.shop_status AS ENUM ('pending', 'active', 'suspended', 'rejected');
CREATE TYPE public.shop_tier AS ENUM ('free', 'verified', 'premium', 'gold', 'platinum');
CREATE TYPE public.subscription_duration AS ENUM ('3_months', '6_months', '12_months', 'lifetime');
CREATE TYPE public.product_status AS ENUM ('active', 'inactive', 'removed');
CREATE TYPE public.ad_placement AS ENUM ('homepage_banner', 'popup', 'sponsored_product', 'sponsored_shop', 'story_ad', 'search_ad', 'category_ad', 'footer_ad');
CREATE TYPE public.ad_status AS ENUM ('pending', 'active', 'paused', 'completed', 'rejected');
CREATE TYPE public.ticket_type AS ENUM ('bus', 'event');
CREATE TYPE public.ticket_status AS ENUM ('active', 'used', 'cancelled', 'expired');
CREATE TYPE public.notification_type AS ENUM ('push', 'email', 'in_app', 'popup');
CREATE TYPE public.report_status AS ENUM ('pending', 'reviewed', 'resolved', 'dismissed');
CREATE TYPE public.payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE public.payment_type AS ENUM ('verification', 'subscription', 'advertisement', 'bus_ticket', 'event_ticket');
CREATE TYPE public.verification_doc_type AS ENUM ('business_certificate', 'tpin', 'nrc', 'passport', 'company_registration', 'tax_clearance', 'trading_license');
CREATE TYPE public.verification_status AS ENUM ('pending', 'approved', 'rejected');

-- =============================================
-- PROFILES TABLE
-- =============================================
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  phone text,
  full_name text,
  avatar_url text,
  role public.user_role NOT NULL DEFAULT 'user'::public.user_role,
  country text DEFAULT 'Zambia',
  city text,
  language text DEFAULT 'en',
  timezone text DEFAULT 'Africa/Lusaka',
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  login_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Auth trigger for new users
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, phone, role)
  VALUES (NEW.id, NEW.email, NEW.phone, 'user'::public.user_role);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Role helper
CREATE OR REPLACE FUNCTION get_user_role(uid uuid)
RETURNS public.user_role
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM profiles WHERE id = uid;
$$;

-- Profiles RLS
CREATE POLICY "Admins full access profiles" ON profiles
  FOR ALL TO authenticated USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

CREATE POLICY "Users view own profile" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users update own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM get_user_role(auth.uid()));

CREATE VIEW public.public_profiles AS
  SELECT id, full_name, avatar_url, role, country, city FROM profiles;

-- =============================================
-- APP SETTINGS TABLE
-- =============================================
CREATE TABLE public.app_settings (
  key text PRIMARY KEY,
  value text,
  description text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read settings" ON app_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage settings" ON app_settings FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- Seed default settings
INSERT INTO public.app_settings (key, value, description) VALUES
  ('app_name', 'ShopNet Zambia', 'Application display name'),
  ('verification_fee', '500', 'Shop verification fee in ZMW (K)'),
  ('free_shop_product_limit', '3', 'Max products for free shop tier'),
  ('free_shop_story_limit_hours', '24', 'Hours between stories for free shops'),
  ('maintenance_mode', 'false', 'Enable/disable maintenance mode'),
  ('maintenance_message', 'We are currently performing maintenance. Please check back soon.', 'Maintenance mode message'),
  ('default_country', 'Zambia', 'Default country for new users'),
  ('default_currency', 'ZMW', 'Default currency code'),
  ('default_language', 'en', 'Default language code'),
  ('verification_validity_options', '["3_months","6_months","12_months","lifetime"]', 'Available subscription durations'),
  ('ad_homepage_banner_price', '500', 'Homepage banner ad price per week (ZMW)'),
  ('ad_popup_price', '300', 'Popup ad price per week (ZMW)'),
  ('ad_sponsored_product_price', '200', 'Sponsored product price per week (ZMW)'),
  ('ad_story_price', '150', 'Story ad price per week (ZMW)'),
  ('bus_commission_percent', '5', 'Platform commission % on bus tickets'),
  ('event_commission_percent', '5', 'Platform commission % on event tickets'),
  ('support_email', 'support@shopnetzambia.com', 'Support email address'),
  ('support_phone', '+260977000000', 'Support phone number');

-- =============================================
-- CATEGORIES TABLE
-- =============================================
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  icon text,
  image_url text,
  description text,
  parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  country text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads categories" ON categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage categories" ON categories FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- Seed business categories
INSERT INTO public.categories (name, slug, icon, sort_order) VALUES
  ('Restaurant', 'restaurant', 'utensils', 1),
  ('Hardware', 'hardware', 'hammer', 2),
  ('Supermarket', 'supermarket', 'shopping-cart', 3),
  ('Electronics', 'electronics', 'smartphone', 4),
  ('Hotel', 'hotel', 'building', 5),
  ('Lodge', 'lodge', 'home', 6),
  ('Mechanic', 'mechanic', 'wrench', 7),
  ('Hospital', 'hospital', 'cross', 8),
  ('Clinic', 'clinic', 'heart-pulse', 9),
  ('School', 'school', 'graduation-cap', 10),
  ('University', 'university', 'book-open', 11),
  ('Law Firm', 'law-firm', 'scale', 12),
  ('Construction', 'construction', 'hard-hat', 13),
  ('Transport', 'transport', 'truck', 14),
  ('Taxi', 'taxi', 'car', 15),
  ('Bus Company', 'bus-company', 'bus', 16),
  ('Courier', 'courier', 'package', 17),
  ('Car Dealer', 'car-dealer', 'car-front', 18),
  ('Farm', 'farm', 'leaf', 19),
  ('Salon', 'salon', 'scissors', 20),
  ('Gym', 'gym', 'dumbbell', 21),
  ('Church', 'church', 'church', 22),
  ('NGO', 'ngo', 'heart-handshake', 23),
  ('Government', 'government', 'landmark', 24),
  ('Travel Agency', 'travel-agency', 'plane', 25),
  ('Insurance', 'insurance', 'shield', 26),
  ('Real Estate', 'real-estate', 'house', 27),
  ('Manufacturer', 'manufacturer', 'factory', 28),
  ('Wholesaler', 'wholesaler', 'warehouse', 29),
  ('Retail Shop', 'retail-shop', 'store', 30),
  ('Service Provider', 'service-provider', 'briefcase', 31),
  ('Fashion & Clothing', 'fashion-clothing', 'shirt', 32),
  ('Food & Beverage', 'food-beverage', 'coffee', 33),
  ('Technology', 'technology', 'cpu', 34),
  ('Beauty & Health', 'beauty-health', 'sparkles', 35);

-- =============================================
-- SHOPS TABLE
-- =============================================
CREATE TABLE public.shops (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text UNIQUE,
  description text,
  category_id uuid REFERENCES public.categories(id),
  logo_url text,
  cover_url text,
  status public.shop_status NOT NULL DEFAULT 'pending'::public.shop_status,
  tier public.shop_tier NOT NULL DEFAULT 'free'::public.shop_tier,
  verified_at timestamptz,
  subscription_expires_at timestamptz,
  subscription_duration public.subscription_duration,
  -- Contact
  whatsapp text,
  phone text,
  email text,
  website text,
  messenger text,
  telegram text,
  -- Location
  country text DEFAULT 'Zambia',
  city text,
  address text,
  latitude numeric(10,7),
  longitude numeric(10,7),
  -- Business hours (JSON: {mon: {open: "08:00", close: "17:00", closed: false}, ...})
  business_hours jsonb DEFAULT '{}',
  -- Stats
  views_count integer NOT NULL DEFAULT 0,
  followers_count integer NOT NULL DEFAULT 0,
  products_count integer NOT NULL DEFAULT 0,
  rating_avg numeric(3,2) NOT NULL DEFAULT 0,
  rating_count integer NOT NULL DEFAULT 0,
  -- QR
  qr_code_url text,
  is_featured boolean NOT NULL DEFAULT false,
  featured_until timestamptz,
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone reads active shops" ON shops FOR SELECT TO anon, authenticated USING (status = 'active'::public.shop_status);
CREATE POLICY "Admins full access shops" ON shops FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));
CREATE POLICY "Owners view own shop" ON shops FOR SELECT TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "Owners update own shop" ON shops FOR UPDATE TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "Users create shop application" ON shops FOR INSERT TO authenticated
  WITH CHECK (owner_id = auth.uid());

-- =============================================
-- SHOP VERIFICATION DOCUMENTS
-- =============================================
CREATE TABLE public.shop_verification_docs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  doc_type public.verification_doc_type NOT NULL,
  file_url text NOT NULL,
  status public.verification_status NOT NULL DEFAULT 'pending'::public.verification_status,
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.shop_verification_docs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners view own docs" ON shop_verification_docs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()));
CREATE POLICY "Owners insert docs" ON shop_verification_docs FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()));
CREATE POLICY "Admins manage docs" ON shop_verification_docs FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- SHOP FOLLOWERS
-- =============================================
CREATE TABLE public.shop_followers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(shop_id, user_id)
);
ALTER TABLE public.shop_followers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads followers count" ON shop_followers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Users manage own follows" ON shop_followers FOR ALL TO authenticated USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- =============================================
-- PRODUCTS TABLE
-- =============================================
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  category_id uuid REFERENCES public.categories(id),
  name text NOT NULL,
  description text,
  bulk_price numeric(12,2),
  discount_price numeric(12,2),
  currency text NOT NULL DEFAULT 'ZMW',
  images jsonb NOT NULL DEFAULT '[]',
  video_url text,
  variants jsonb DEFAULT '[]',
  tags text[],
  status public.product_status NOT NULL DEFAULT 'active'::public.product_status,
  is_available boolean NOT NULL DEFAULT true,
  views_count integer NOT NULL DEFAULT 0,
  favourites_count integer NOT NULL DEFAULT 0,
  shares_count integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  featured_until timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active products" ON products FOR SELECT TO anon, authenticated
  USING (status = 'active'::public.product_status AND EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND status = 'active'::public.shop_status));
CREATE POLICY "Admins full access products" ON products FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));
CREATE POLICY "Owners manage own products" ON products FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()));

-- =============================================
-- PRODUCT FAVOURITES
-- =============================================
CREATE TABLE public.product_favourites (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(product_id, user_id)
);
ALTER TABLE public.product_favourites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own favourites" ON product_favourites FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- =============================================
-- STORIES TABLE
-- =============================================
CREATE TABLE public.stories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  media_url text NOT NULL,
  media_type text NOT NULL DEFAULT 'image',
  caption text,
  link_url text,
  views_count integer NOT NULL DEFAULT 0,
  clicks_count integer NOT NULL DEFAULT 0,
  shares_count integer NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  is_ad boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active stories" ON stories FOR SELECT TO anon, authenticated
  USING (expires_at > now());
CREATE POLICY "Owners manage own stories" ON stories FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()));
CREATE POLICY "Admins manage stories" ON stories FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- HERO BANNERS TABLE
-- =============================================
CREATE TABLE public.hero_banners (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text,
  subtitle text,
  image_url text NOT NULL,
  link_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active banners" ON hero_banners FOR SELECT TO anon, authenticated
  USING (is_active = true AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at > now()));
CREATE POLICY "Admins manage banners" ON hero_banners FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- Seed hero banners
INSERT INTO public.hero_banners (title, subtitle, image_url, sort_order, is_active) VALUES
  ('Discover Zambia''s Best Businesses', 'Find verified shops, products, and services near you', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_b8076931-a35d-401c-8930-b4e88d0465f9.jpg', 1, true),
  ('Fresh Markets & Local Produce', 'Support local farmers and vendors across Zambia', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_2d8e125d-f86a-478a-9507-6894577cd717.jpg', 2, true),
  ('Shop Smart, Buy Local', 'Browse thousands of products from verified businesses', 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_4961859f-486d-453b-a791-fac94a64c795.jpg', 3, true);

-- =============================================
-- ADVERTISEMENTS TABLE
-- =============================================
CREATE TABLE public.advertisements (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id uuid REFERENCES public.shops(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  image_url text,
  link_url text,
  placement public.ad_placement NOT NULL,
  status public.ad_status NOT NULL DEFAULT 'pending'::public.ad_status,
  budget numeric(12,2),
  spent numeric(12,2) NOT NULL DEFAULT 0,
  impressions integer NOT NULL DEFAULT 0,
  clicks integer NOT NULL DEFAULT 0,
  target_country text,
  target_city text,
  target_category_id uuid REFERENCES public.categories(id),
  starts_at timestamptz,
  ends_at timestamptz,
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.advertisements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active ads" ON advertisements FOR SELECT TO anon, authenticated
  USING (status = 'active'::public.ad_status AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at > now()));
CREATE POLICY "Owners manage own ads" ON advertisements FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()));
CREATE POLICY "Admins manage ads" ON advertisements FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- NOTIFICATIONS TABLE
-- =============================================
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  type public.notification_type NOT NULL DEFAULT 'in_app'::public.notification_type,
  data jsonb DEFAULT '{}',
  is_read boolean NOT NULL DEFAULT false,
  is_broadcast boolean NOT NULL DEFAULT false,
  target_country text,
  target_role public.user_role,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own notifications" ON notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR (is_broadcast = true AND (target_country IS NULL OR target_country = (SELECT country FROM profiles WHERE id = auth.uid()))));
CREATE POLICY "Users mark read" ON notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins manage notifications" ON notifications FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- PAYMENTS TABLE
-- =============================================
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  shop_id uuid REFERENCES public.shops(id),
  type public.payment_type NOT NULL,
  amount numeric(12,2) NOT NULL,
  currency text NOT NULL DEFAULT 'ZMW',
  status public.payment_status NOT NULL DEFAULT 'pending'::public.payment_status,
  reference text UNIQUE,
  description text,
  metadata jsonb DEFAULT '{}',
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own payments" ON payments FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users create payments" ON payments FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins manage payments" ON payments FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- REVIEWS TABLE
-- =============================================
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  images jsonb DEFAULT '[]',
  owner_reply text,
  owner_replied_at timestamptz,
  is_approved boolean NOT NULL DEFAULT true,
  report_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(shop_id, user_id)
);
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads approved reviews" ON reviews FOR SELECT TO anon, authenticated USING (is_approved = true);
CREATE POLICY "Users create reviews" ON reviews FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners reply to reviews" ON reviews FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()));
CREATE POLICY "Users delete own reviews" ON reviews FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins manage reviews" ON reviews FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- COUPONS TABLE
-- =============================================
CREATE TABLE public.coupons (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  code text NOT NULL,
  discount_percent integer NOT NULL CHECK (discount_percent >= 1 AND discount_percent <= 100),
  max_uses integer,
  used_count integer NOT NULL DEFAULT 0,
  expires_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(shop_id, code)
);
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active coupons" ON coupons FOR SELECT TO anon, authenticated
  USING (is_active = true AND (expires_at IS NULL OR expires_at > now()));
CREATE POLICY "Owners manage coupons" ON coupons FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()));

-- =============================================
-- FLASH SALES TABLE
-- =============================================
CREATE TABLE public.flash_sales (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  discount_percent integer CHECK (discount_percent >= 1 AND discount_percent <= 100),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.flash_sales ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active sales" ON flash_sales FOR SELECT TO anon, authenticated
  USING (is_active = true AND starts_at <= now() AND ends_at > now());
CREATE POLICY "Owners manage flash sales" ON flash_sales FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM shops WHERE id = shop_id AND owner_id = auth.uid()));

-- =============================================
-- REPORTS TABLE
-- =============================================
CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id),
  target_type text NOT NULL, -- 'product', 'shop', 'review', 'story'
  target_id uuid NOT NULL,
  reason text NOT NULL,
  description text,
  status public.report_status NOT NULL DEFAULT 'pending'::public.report_status,
  admin_notes text,
  resolved_by uuid REFERENCES public.profiles(id),
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users create reports" ON reports FOR INSERT TO authenticated WITH CHECK (reporter_id = auth.uid());
CREATE POLICY "Users view own reports" ON reports FOR SELECT TO authenticated USING (reporter_id = auth.uid());
CREATE POLICY "Admins manage reports" ON reports FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role, 'moderator'::public.user_role));

-- =============================================
-- BUS OPERATORS TABLE
-- =============================================
CREATE TABLE public.bus_operators (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id),
  name text NOT NULL,
  logo_url text,
  phone text,
  email text,
  country text DEFAULT 'Zambia',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.bus_operators ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active operators" ON bus_operators FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Admins manage operators" ON bus_operators FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- BUS ROUTES TABLE
-- =============================================
CREATE TABLE public.bus_routes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  operator_id uuid NOT NULL REFERENCES public.bus_operators(id) ON DELETE CASCADE,
  origin text NOT NULL,
  destination text NOT NULL,
  stops jsonb DEFAULT '[]',
  distance_km numeric(8,2),
  duration_hours numeric(4,2),
  price numeric(10,2) NOT NULL,
  currency text NOT NULL DEFAULT 'ZMW',
  departure_times jsonb DEFAULT '[]',
  seat_map jsonb DEFAULT '{}',
  total_seats integer NOT NULL DEFAULT 40,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.bus_routes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active routes" ON bus_routes FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Admins manage routes" ON bus_routes FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- BUS TICKETS TABLE
-- =============================================
CREATE TABLE public.bus_tickets (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_id uuid NOT NULL REFERENCES public.bus_routes(id),
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  payment_id uuid REFERENCES public.payments(id),
  seat_number text NOT NULL,
  departure_date date NOT NULL,
  departure_time text NOT NULL,
  passenger_name text NOT NULL,
  passenger_phone text,
  qr_code text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  status public.ticket_status NOT NULL DEFAULT 'active'::public.ticket_status,
  booked_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.bus_tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own tickets" ON bus_tickets FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users buy tickets" ON bus_tickets FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins manage bus tickets" ON bus_tickets FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- EVENTS TABLE
-- =============================================
CREATE TABLE public.events (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  organiser_id uuid NOT NULL REFERENCES public.profiles(id),
  title text NOT NULL,
  description text,
  image_url text,
  venue text,
  city text,
  country text DEFAULT 'Zambia',
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  ticket_types jsonb NOT NULL DEFAULT '[]',
  total_capacity integer,
  tickets_sold integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active events" ON events FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Organisers manage own events" ON events FOR ALL TO authenticated
  USING (organiser_id = auth.uid()) WITH CHECK (organiser_id = auth.uid());
CREATE POLICY "Admins manage events" ON events FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- EVENT TICKETS TABLE
-- =============================================
CREATE TABLE public.event_tickets (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id uuid NOT NULL REFERENCES public.events(id),
  user_id uuid NOT NULL REFERENCES public.profiles(id),
  payment_id uuid REFERENCES public.payments(id),
  ticket_type text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  unit_price numeric(10,2) NOT NULL,
  attendee_name text NOT NULL,
  attendee_email text,
  qr_code text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  status public.ticket_status NOT NULL DEFAULT 'active'::public.ticket_status,
  scanned_at timestamptz,
  booked_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.event_tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own event tickets" ON event_tickets FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users buy event tickets" ON event_tickets FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admins manage event tickets" ON event_tickets FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));

-- =============================================
-- AUDIT LOGS TABLE
-- =============================================
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES public.profiles(id),
  action text NOT NULL,
  entity_type text,
  entity_id uuid,
  old_data jsonb,
  new_data jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read audit logs" ON audit_logs FOR SELECT TO authenticated
  USING (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role));
CREATE POLICY "System inserts audit logs" ON audit_logs FOR INSERT TO authenticated WITH CHECK (true);

-- =============================================
-- STORAGE BUCKETS
-- =============================================
INSERT INTO storage.buckets (id, name, public) VALUES
  ('shop-assets', 'shop-assets', true),
  ('product-assets', 'product-assets', true),
  ('story-assets', 'story-assets', true),
  ('user-avatars', 'user-avatars', true),
  ('verification-docs', 'verification-docs', false),
  ('event-assets', 'event-assets', true),
  ('ad-assets', 'ad-assets', true),
  ('banner-assets', 'banner-assets', true);

-- Storage policies
CREATE POLICY "Public shop assets readable" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'shop-assets');
CREATE POLICY "Authenticated upload shop assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'shop-assets');
CREATE POLICY "Public product assets readable" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'product-assets');
CREATE POLICY "Authenticated upload product assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'product-assets');
CREATE POLICY "Public story assets readable" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'story-assets');
CREATE POLICY "Authenticated upload story assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'story-assets');
CREATE POLICY "Public user avatars readable" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'user-avatars');
CREATE POLICY "Authenticated upload avatars" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'user-avatars');
CREATE POLICY "Owners upload verification docs" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'verification-docs');
CREATE POLICY "Admins read verification docs" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'verification-docs' AND (get_user_role(auth.uid()) IN ('admin'::public.user_role, 'super_admin'::public.user_role)
    OR auth.uid()::text = (storage.foldername(name))[1]));
CREATE POLICY "Public event assets readable" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'event-assets');
CREATE POLICY "Authenticated upload event assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'event-assets');
CREATE POLICY "Public ad assets readable" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'ad-assets');
CREATE POLICY "Authenticated upload ad assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'ad-assets');
CREATE POLICY "Public banner assets readable" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'banner-assets');
CREATE POLICY "Admin upload banner assets" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'banner-assets');

-- =============================================
-- pg_cron: Auto-expire subscriptions daily
-- =============================================
SELECT cron.schedule(
  'expire-shop-subscriptions',
  '0 1 * * *',
  $$
    UPDATE public.shops
    SET tier = 'free'::public.shop_tier
    WHERE tier != 'free'::public.shop_tier
      AND subscription_expires_at IS NOT NULL
      AND subscription_expires_at < now()
      AND subscription_duration != 'lifetime'::public.subscription_duration;
  $$
);
