// =============================================
// SHOPNET ZAMBIA TYPE DEFINITIONS
// =============================================

export type UserRole = 'visitor' | 'user' | 'moderator' | 'admin' | 'super_admin';
export type ShopStatus = 'pending' | 'active' | 'suspended' | 'rejected';
export type ShopTier = 'free' | 'verified' | 'premium' | 'gold' | 'platinum';
export type SubscriptionDuration = '3_months' | '6_months' | '12_months' | 'lifetime';
export type ProductStatus = 'active' | 'inactive' | 'removed';
export type AdPlacement = 'homepage_banner' | 'popup' | 'sponsored_product' | 'sponsored_shop' | 'story_ad' | 'search_ad' | 'category_ad' | 'footer_ad';
export type AdStatus = 'pending' | 'active' | 'paused' | 'completed' | 'rejected';
export type TicketType = 'bus' | 'event';
export type TicketStatus = 'active' | 'used' | 'cancelled' | 'expired';
export type NotificationType = 'push' | 'email' | 'in_app' | 'popup';
export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';
export type PaymentType = 'verification' | 'subscription' | 'advertisement' | 'bus_ticket' | 'event_ticket';
export type VerificationDocType = 'business_certificate' | 'tpin' | 'nrc' | 'passport' | 'company_registration' | 'tax_clearance' | 'trading_license';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';

export interface Profile {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  country: string | null;
  city: string | null;
  language: string | null;
  timezone: string | null;
  is_active: boolean;
  status: string | null;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  image_url: string | null;
  description: string | null;
  parent_id: string | null;
  country: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface BusinessHours {
  mon?: { open: string; close: string; closed: boolean };
  tue?: { open: string; close: string; closed: boolean };
  wed?: { open: string; close: string; closed: boolean };
  thu?: { open: string; close: string; closed: boolean };
  fri?: { open: string; close: string; closed: boolean };
  sat?: { open: string; close: string; closed: boolean };
  sun?: { open: string; close: string; closed: boolean };
}

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  slug: string | null;
  description: string | null;
  category_id: string | null;
  logo_url: string | null;
  cover_url: string | null;
  status: ShopStatus;
  tier: ShopTier;
  verified_at: string | null;
  subscription_expires_at: string | null;
  subscription_duration: SubscriptionDuration | null;
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  messenger: string | null;
  telegram: string | null;
  country: string | null;
  city: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  business_hours: BusinessHours;
  views_count: number;
  followers_count: number;
  products_count: number;
  rating_avg: number;
  rating_count: number;
  qr_code_url: string | null;
  is_featured: boolean;
  featured_until: string | null;
  created_at: string;
  updated_at: string;
  // joined
  category?: Category;
  owner?: Profile;
}

export interface ProductVariant {
  name: string;
  options: string[];
}

export interface Product {
  id: string;
  shop_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  bulk_price: number | null;
  discount_price: number | null;
  currency: string;
  images: string[];
  video_url: string | null;
  variants: ProductVariant[];
  tags: string[] | null;
  status: ProductStatus;
  is_available: boolean;
  views_count: number;
  favourites_count: number;
  shares_count: number;
  is_featured: boolean;
  featured_until: string | null;
  created_at: string;
  updated_at: string;
  // joined
  shop?: Shop;
  category?: Category;
}

export interface Story {
  id: string;
  shop_id: string;
  media_url: string;
  media_type: 'image' | 'video';
  caption: string | null;
  link_url: string | null;
  views_count: number;
  clicks_count: number;
  shares_count: number;
  expires_at: string;
  is_ad: boolean;
  created_at: string;
  // joined
  shop?: Shop;
}

export interface HeroBanner {
  id: string;
  title: string | null;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export interface Advertisement {
  id: string;
  shop_id: string | null;
  title: string;
  description: string | null;
  image_url: string | null;
  link_url: string | null;
  placement: AdPlacement;
  status: AdStatus;
  budget: number | null;
  spent: number;
  impressions: number;
  clicks: number;
  target_country: string | null;
  target_city: string | null;
  target_category_id: string | null;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  // joined
  shop?: Shop;
}

export interface Notification {
  id: string;
  user_id: string | null;
  title: string;
  body: string;
  type: NotificationType;
  data: Record<string, unknown>;
  is_read: boolean;
  is_broadcast: boolean;
  target_country: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  shop_id: string | null;
  type: PaymentType;
  amount: number;
  currency: string;
  status: PaymentStatus;
  reference: string | null;
  description: string | null;
  metadata: Record<string, unknown>;
  paid_at: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  shop_id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  images: string[];
  owner_reply: string | null;
  owner_replied_at: string | null;
  is_approved: boolean;
  report_count: number;
  created_at: string;
  // joined
  user?: Profile;
}

export interface Coupon {
  id: string;
  shop_id: string;
  code: string;
  discount_percent: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface FlashSale {
  id: string;
  shop_id: string;
  title: string;
  description: string | null;
  discount_percent: number | null;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  created_at: string;
}

export interface BusOperator {
  id: string;
  owner_id: string;
  name: string;
  logo_url: string | null;
  phone: string | null;
  email: string | null;
  country: string | null;
  is_active: boolean;
  created_at: string;
}

export interface BusRoute {
  id: string;
  operator_id: string;
  origin: string;
  destination: string;
  stops: string[];
  distance_km: number | null;
  duration_hours: number | null;
  price: number;
  currency: string;
  departure_times: string[];
  seat_map: Record<string, unknown>;
  total_seats: number;
  available_seats: number;
  is_active: boolean;
  created_at: string;
  // joined
  operator?: BusOperator;
}

export interface BusTicket {
  id: string;
  route_id: string;
  user_id: string;
  payment_id: string | null;
  seat_number: string;
  departure_date: string;
  departure_time: string;
  passenger_name: string;
  passenger_phone: string | null;
  qr_code: string;
  status: TicketStatus;
  booked_at: string;
  // joined
  route?: BusRoute;
}

export interface EventTicketType {
  id: string;
  name: string;
  description: string | null;
  price: number;
  capacity: number;
  sold: number;
}

export interface Event {
  id: string;
  organiser_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  venue: string | null;
  city: string | null;
  country: string | null;
  starts_at: string;
  ends_at: string | null;
  ticket_types: EventTicketType[];
  total_capacity: number | null;
  tickets_sold: number;
  is_active: boolean;
  created_at: string;
  // joined
  organiser?: Profile;
}

export interface EventTicket {
  id: string;
  event_id: string;
  user_id: string;
  payment_id: string | null;
  ticket_type: string;
  quantity: number;
  unit_price: number;
  attendee_name: string;
  attendee_email: string | null;
  qr_code: string;
  status: TicketStatus;
  scanned_at: string | null;
  booked_at: string;
  // joined
  event?: Event;
}

export interface AppSetting {
  key: string;
  value: string | null;
  description: string | null;
  updated_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  target_type: string;
  target_id: string;
  reason: string;
  description: string | null;
  status: ReportStatus;
  admin_notes: string | null;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

// Chat
export interface ChatConversation {
  id: string;
  buyer_id: string;
  shop_id: string;
  last_message: string | null;
  last_message_at: string;
  buyer_unread: number;
  seller_unread: number;
  created_at: string;
  // joined
  buyer?: Profile;
  shop?: Shop;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  is_read: boolean;
  created_at: string;
  // joined
  sender?: Profile;
}

// Feed item union type
export type FeedItemType = 'product' | 'story' | 'sponsored_product' | 'sponsored_shop' | 'banner_ad' | 'verified_shop' | 'promotion';

export interface FeedItem {
  id: string;
  type: FeedItemType;
  data: Product | Shop | Advertisement | Story;
  created_at: string;
}

// Pagination
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Admin Stats
export interface AdminStats {
  total_users: number;
  total_shops: number;
  total_products: number;
  total_revenue: number;
  pending_verifications: number;
  pending_reports: number;
}

// Verification
export interface Verification {
  id: string;
  shop_id: string;
  requested_tier: ShopTier;
  duration: SubscriptionDuration | null;
  amount_paid: number | null;
  status: VerificationStatus;
  documents: Record<string, string>;
  rejection_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  // joined
  shop?: Shop;
}
