import { supabase } from '@/db/supabase';
import type {
  Shop, Product, Category, Story, HeroBanner, Advertisement,
  Notification, Review, BusRoute, BusTicket, Event, EventTicket,
  Coupon, FlashSale, Payment, Report, AppSetting, Profile, BusOperator,
  AdminStats, Verification, ChatConversation, ChatMessage
} from '@/types/types';

// =============================================
// APP SETTINGS
// =============================================
export async function getAppSettings(): Promise<AppSetting[]> {
  const { data } = await supabase.from('app_settings').select('*').order('key');
  return Array.isArray(data) ? data : [];
}

export async function getAppSetting(key: string): Promise<string | null> {
  const { data } = await supabase.from('app_settings').select('value').eq('key', key).maybeSingle();
  return data?.value ?? null;
}

export async function updateAppSetting(key: string, value: string): Promise<void> {
  await supabase.from('app_settings').upsert({ key, value, updated_at: new Date().toISOString() });
}

// =============================================
// CATEGORIES
// =============================================
export async function getCategories(): Promise<Category[]> {
  const { data } = await supabase.from('categories').select('*').eq('is_active', true).order('sort_order');
  return Array.isArray(data) ? data : [];
}

// =============================================
// SHOPS
// =============================================
export async function getShops(opts?: {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  city?: string;
  tier?: string;
  featured?: boolean;
}) {
  const { page = 1, pageSize = 20, search, category, city, tier, featured } = opts ?? {};
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('shops')
    .select('*, category:categories(id,name,slug,icon)', { count: 'exact' })
    .eq('status', 'active')
    .order('is_featured', { ascending: false })
    .order('rating_avg', { ascending: false })
    .range(from, to);

  if (search) query = query.ilike('name', `%${search}%`);
  if (category) query = query.eq('category_id', category);
  if (city) query = query.ilike('city', `%${city}%`);
  if (tier) query = query.eq('tier', tier);
  if (featured) query = query.eq('is_featured', true);

  const { data, count } = await query;
  return { data: Array.isArray(data) ? (data as Shop[]) : [], total: count ?? 0 };
}

export async function getShopById(id: string): Promise<Shop | null> {
  const { data } = await supabase.from('shops').select('*, category:categories(*), owner:profiles(id,full_name,avatar_url)').eq('id', id).maybeSingle();
  return data as Shop | null;
}

export async function getMyShop(): Promise<Shop | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from('shops').select('*').eq('owner_id', user.id).maybeSingle();
  return data as Shop | null;
}

export async function createShopApplication(payload: Partial<Shop>): Promise<void> {
  await supabase.from('shops').insert(payload);
}

export async function updateShop(id: string, payload: Partial<Shop>): Promise<void> {
  await supabase.from('shops').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', id);
}

export async function followShop(shopId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('shop_followers').insert({ shop_id: shopId, user_id: user.id });
}

export async function unfollowShop(shopId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('shop_followers').delete().eq('shop_id', shopId).eq('user_id', user.id);
}

export async function isFollowingShop(shopId: string): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data } = await supabase.from('shop_followers').select('id').eq('shop_id', shopId).eq('user_id', user.id).maybeSingle();
  return !!data;
}

// =============================================
// PRODUCTS
// =============================================
export async function getProducts(opts?: {
  page?: number;
  pageSize?: number;
  search?: string;
  shopId?: string;
  categoryId?: string;
  featured?: boolean;
}) {
  const { page = 1, pageSize = 24, search, shopId, categoryId, featured } = opts ?? {};
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('products')
    .select('*, shop:shops(id,name,slug,logo_url,tier,rating_avg), category:categories(id,name,slug)', { count: 'exact' })
    .eq('status', 'active')
    .eq('is_available', true)
    .order('is_featured', { ascending: false })
    .order('views_count', { ascending: false })
    .range(from, to);

  if (search) query = query.ilike('name', `%${search}%`);
  if (shopId) query = query.eq('shop_id', shopId);
  if (categoryId) query = query.eq('category_id', categoryId);
  if (featured) query = query.eq('is_featured', true);

  const { data, count } = await query;
  return { data: Array.isArray(data) ? (data as Product[]) : [], total: count ?? 0 };
}

export async function getProductById(id: string): Promise<Product | null> {
  const { data } = await supabase.from('products').select('*, shop:shops(*, category:categories(*)), category:categories(*)').eq('id', id).maybeSingle();
  // Increment view
  if (data) supabase.rpc('increment_product_views' as never, { product_id: id } as never).then(() => null);
  return data as Product | null;
}

export async function getMyShopProducts(shopId: string): Promise<Product[]> {
  const { data } = await supabase.from('products').select('*').eq('shop_id', shopId).order('created_at', { ascending: false });
  return Array.isArray(data) ? (data as Product[]) : [];
}

export async function createProduct(payload: Partial<Product>): Promise<void> {
  await supabase.from('products').insert(payload);
}

export async function updateProduct(id: string, payload: Partial<Product>): Promise<void> {
  await supabase.from('products').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', id);
}

export async function deleteProduct(id: string): Promise<void> {
  await supabase.from('products').update({ status: 'removed' as const }).eq('id', id);
}

export async function toggleFavouriteProduct(productId: string): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: existing } = await supabase.from('product_favourites').select('id').eq('product_id', productId).eq('user_id', user.id).maybeSingle();
  if (existing) {
    await supabase.from('product_favourites').delete().eq('product_id', productId).eq('user_id', user.id);
    return false;
  }
  await supabase.from('product_favourites').insert({ product_id: productId, user_id: user.id });
  return true;
}

export async function getFavouriteProducts(): Promise<Product[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase.from('product_favourites').select('product:products(*, shop:shops(id,name,logo_url,tier))').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
  return Array.isArray(data) ? data.map((d: { product: unknown }) => d.product as Product).filter(Boolean) : [];
}

// =============================================
// STORIES
// =============================================
export async function getActiveStories(): Promise<Story[]> {
  const { data } = await supabase.from('stories').select('*, shop:shops(id,name,logo_url,tier)').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(50);
  return Array.isArray(data) ? (data as Story[]) : [];
}

export async function getShopStories(shopId: string): Promise<Story[]> {
  const { data } = await supabase.from('stories').select('*').eq('shop_id', shopId).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false });
  return Array.isArray(data) ? (data as Story[]) : [];
}

// =============================================
// HERO BANNERS
// =============================================
export async function getHeroBanners(): Promise<HeroBanner[]> {
  const { data } = await supabase.from('hero_banners').select('*').eq('is_active', true).order('sort_order');
  return Array.isArray(data) ? (data as HeroBanner[]) : [];
}

// =============================================
// ADVERTISEMENTS
// =============================================
export async function getActiveAds(placement: string): Promise<Advertisement[]> {
  const { data } = await supabase.from('advertisements').select('*, shop:shops(id,name,logo_url)').eq('placement', placement).eq('status', 'active').limit(5);
  return Array.isArray(data) ? (data as Advertisement[]) : [];
}

// =============================================
// NOTIFICATIONS
// =============================================
export async function getMyNotifications(): Promise<Notification[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase.from('notifications').select('*').or(`user_id.eq.${user.id},is_broadcast.eq.true`).order('created_at', { ascending: false }).limit(50);
  return Array.isArray(data) ? (data as Notification[]) : [];
}

export async function markNotificationRead(id: string): Promise<void> {
  await supabase.from('notifications').update({ is_read: true }).eq('id', id);
}

export async function markAllNotificationsRead(): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false);
}

// =============================================
// REVIEWS
// =============================================
export async function getShopReviews(shopId: string): Promise<Review[]> {
  const { data } = await supabase.from('reviews').select('*, user:profiles(id,full_name,avatar_url)').eq('shop_id', shopId).eq('is_approved', true).order('created_at', { ascending: false }).limit(20);
  return Array.isArray(data) ? (data as Review[]) : [];
}

export async function createReview(payload: { shop_id: string; rating: number; comment?: string; images?: string[] }): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('reviews').insert({ ...payload, user_id: user.id });
}

// =============================================
// BUS TICKETS
// =============================================
export async function getBusRoutes(opts?: { origin?: string; destination?: string }): Promise<BusRoute[]> {
  const { origin, destination } = opts ?? {};
  let query = supabase.from('bus_routes').select('*, operator:bus_operators(id,name,logo_url)').eq('is_active', true).order('price');
  if (origin) query = query.ilike('origin', `%${origin}%`);
  if (destination) query = query.ilike('destination', `%${destination}%`);
  const { data } = await query.limit(30);
  return Array.isArray(data) ? (data as BusRoute[]) : [];
}

export async function getBusOperators(): Promise<BusOperator[]> {
  const { data } = await supabase.from('bus_operators').select('*').eq('is_active', true).order('name');
  return Array.isArray(data) ? (data as BusOperator[]) : [];
}

export async function getMyBusTickets(): Promise<BusTicket[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase.from('bus_tickets').select('*, route:bus_routes(*, operator:bus_operators(*))').eq('user_id', user.id).order('booked_at', { ascending: false }).limit(20);
  return Array.isArray(data) ? (data as BusTicket[]) : [];
}

// =============================================
// EVENTS
// =============================================
export async function getEvents(opts?: { page?: number; city?: string }): Promise<Event[]> {
  const { page = 1, city } = opts ?? {};
  const from = (page - 1) * 20;
  let query = supabase.from('events').select('*').eq('is_active', true).gte('starts_at', new Date().toISOString()).order('starts_at').range(from, from + 19);
  if (city) query = query.ilike('city', `%${city}%`);
  const { data } = await query;
  return Array.isArray(data) ? (data as Event[]) : [];
}

export async function getEventById(id: string): Promise<Event | null> {
  const { data } = await supabase.from('events').select('*, organiser:profiles(id,full_name,avatar_url)').eq('id', id).maybeSingle();
  return data as Event | null;
}

export async function getMyEventTickets(): Promise<EventTicket[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase.from('event_tickets').select('*, event:events(*)').eq('user_id', user.id).order('booked_at', { ascending: false }).limit(20);
  return Array.isArray(data) ? (data as EventTicket[]) : [];
}

// =============================================
// PROFILE
// =============================================
export async function getMyProfile(): Promise<Profile | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  return data as Profile | null;
}

export async function updateProfile(payload: Partial<Profile>): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('profiles').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', user.id);
}

// =============================================
// PAYMENTS
// =============================================
export async function getMyPayments(): Promise<Payment[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase.from('payments').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
  return Array.isArray(data) ? (data as Payment[]) : [];
}

export async function createPayment(payload: Partial<Payment>): Promise<string | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from('payments').insert({ ...payload, user_id: user.id }).select('id').maybeSingle();
  return data?.id ?? null;
}

// =============================================
// REPORTS
// =============================================
export async function createReport(payload: { target_type: string; target_id: string; reason: string; description?: string }): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('reports').insert({ ...payload, reporter_id: user.id });
}

// =============================================
// COUPONS & FLASH SALES
// =============================================
export async function getShopCoupons(shopId: string): Promise<Coupon[]> {
  const { data } = await supabase.from('coupons').select('*').eq('shop_id', shopId).eq('is_active', true).order('created_at', { ascending: false });
  return Array.isArray(data) ? (data as Coupon[]) : [];
}

export async function getShopFlashSales(shopId: string): Promise<FlashSale[]> {
  const now = new Date().toISOString();
  const { data } = await supabase.from('flash_sales').select('*').eq('shop_id', shopId).eq('is_active', true).lte('starts_at', now).gte('ends_at', now);
  return Array.isArray(data) ? (data as FlashSale[]) : [];
}

// =============================================
// ADMIN
// =============================================
export async function adminGetAllUsers(page = 1): Promise<Profile[]> {
  const from = (page - 1) * 50;
  const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false }).range(from, from + 49);
  return Array.isArray(data) ? (data as Profile[]) : [];
}

export async function adminGetAllShops(page = 1): Promise<Shop[]> {
  const from = (page - 1) * 50;
  const { data } = await supabase.from('shops').select('*, category:categories(id,name), owner:profiles(id,full_name,email)').order('created_at', { ascending: false }).range(from, from + 49);
  return Array.isArray(data) ? (data as Shop[]) : [];
}

export async function adminUpdateShopStatus(id: string, status: string): Promise<void> {
  await supabase.from('shops').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
}

export async function adminUpdateShopTier(id: string, tier: string, expiresAt?: string): Promise<void> {
  await supabase.from('shops').update({ tier, subscription_expires_at: expiresAt ?? null, updated_at: new Date().toISOString() }).eq('id', id);
}

export async function adminGetReports(page = 1): Promise<Report[]> {
  const from = (page - 1) * 50;
  const { data } = await supabase.from('reports').select('*, reporter:profiles(id,full_name)').order('created_at', { ascending: false }).range(from, from + 49);
  return Array.isArray(data) ? (data as Report[]) : [];
}

export async function adminBroadcastNotification(payload: { title: string; body: string; target_country?: string }): Promise<void> {
  await supabase.from('notifications').insert({ ...payload, is_broadcast: true, type: 'in_app' });
}

export async function adminGetPayments(page = 1): Promise<Payment[]> {
  const from = (page - 1) * 50;
  const { data } = await supabase.from('payments').select('*, user:profiles(id,full_name,email)').order('created_at', { ascending: false }).range(from, from + 49);
  return Array.isArray(data) ? (data as Payment[]) : [];
}

export async function adminUpdateUserStatus(id: string, status: string): Promise<void> {
  await supabase.from('profiles').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
}

export async function adminFeatureShop(id: string, featured: boolean): Promise<void> {
  const featuredUntil = featured ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() : null;
  await supabase.from('shops').update({ is_featured: featured, featured_until: featuredUntil, updated_at: new Date().toISOString() }).eq('id', id);
}

export async function adminGetStats(): Promise<AdminStats> {
  const [users, shops, products, payments, verifications, reports] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('shops').select('id', { count: 'exact', head: true }),
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('payments').select('amount').eq('status', 'completed'),
    supabase.from('shop_verifications').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);
  const totalRevenue = Array.isArray(payments.data) ? payments.data.reduce((sum, p) => sum + (p.amount ?? 0), 0) : 0;
  return {
    total_users: users.count ?? 0,
    total_shops: shops.count ?? 0,
    total_products: products.count ?? 0,
    total_revenue: totalRevenue,
    pending_verifications: verifications.count ?? 0,
    pending_reports: reports.count ?? 0,
  };
}

export async function createVerificationRequest(payload: {
  shop_id: string;
  requested_tier: string;
  duration: string;
  amount_paid: number;
  documents: Record<string, string>;
}): Promise<string | null> {
  const { data } = await supabase
    .from('shop_verifications')
    .insert({
      shop_id: payload.shop_id,
      requested_tier: payload.requested_tier,
      duration: payload.duration,
      amount_paid: payload.amount_paid,
      documents: payload.documents,
      status: 'pending',
    })
    .select('id')
    .maybeSingle();
  return data?.id ?? null;
}

export async function adminGetVerificationRequests(): Promise<Verification[]> {
  const { data } = await supabase
    .from('shop_verifications')
    .select('*, shop:shops(id,name,logo_url,city)')
    .order('created_at', { ascending: false })
    .limit(100);
  return Array.isArray(data) ? (data as Verification[]) : [];
}

export async function adminApproveVerification(id: string): Promise<void> {
  const { data: v } = await supabase.from('shop_verifications').select('shop_id,requested_tier,duration').eq('id', id).maybeSingle();
  if (!v) return;
  const durationMap: Record<string, number> = { '3_months': 90, '6_months': 180, '12_months': 365, lifetime: 99999 };
  const days = durationMap[v.duration ?? '3_months'] ?? 90;
  const expiresAt = v.duration === 'lifetime' ? null : new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  await Promise.all([
    supabase.from('shop_verifications').update({ status: 'approved', reviewed_at: new Date().toISOString() }).eq('id', id),
    supabase.from('shops').update({ tier: v.requested_tier, subscription_expires_at: expiresAt, verified_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', v.shop_id),
  ]);
}

export async function adminRejectVerification(id: string, reason: string): Promise<void> {
  await supabase.from('shop_verifications').update({ status: 'rejected', rejection_reason: reason, reviewed_at: new Date().toISOString() }).eq('id', id);
}

export async function adminUpdateAppSettings(updates: { key: string; value: string }[]): Promise<void> {
  const rows = updates.map(u => ({ key: u.key, value: u.value, updated_at: new Date().toISOString() }));
  await supabase.from('app_settings').upsert(rows, { onConflict: 'key' });
}

export async function bookBusTicket(payload: {
  route_id: string;
  seat_number: string;
  departure_date: string;
  departure_time: string;
  passenger_name: string;
  passenger_phone?: string;
  amount?: number;
  payment_id?: string;
}): Promise<BusTicket | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const qr_code = `BUS-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const { data } = await supabase.from('bus_tickets').insert({ ...payload, user_id: user.id, qr_code, status: 'active', booked_at: new Date().toISOString() }).select().maybeSingle();
  return data as BusTicket | null;
}

export async function bookEventTicket(payload: {
  event_id: string;
  ticket_type_id?: string;
  ticket_type: string;
  quantity: number;
  amount?: number;
  unit_price?: number;
  attendee_name: string;
  attendee_phone?: string;
  attendee_email?: string;
  payment_id?: string;
}): Promise<EventTicket | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const qr_code = `EVT-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const { data } = await supabase
    .from('event_tickets')
    .insert({ ...payload, user_id: user.id, qr_code, status: 'active', booked_at: new Date().toISOString() })
    .select()
    .maybeSingle();
  return data as EventTicket | null;
}

export async function resolveReport(id: string, action: 'resolved' | 'dismissed', notes?: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('reports').update({ status: action, admin_notes: notes ?? null, resolved_by: user?.id ?? null, resolved_at: new Date().toISOString() }).eq('id', id);
}

// =============================================
// CHAT / MESSAGES
// =============================================

export async function getMyConversations(): Promise<ChatConversation[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase
    .from('chat_conversations')
    .select('*, buyer:profiles!buyer_id(id,full_name,avatar_url), shop:shops(id,name,logo_url,slug)')
    .or(`buyer_id.eq.${user.id},shop_id.in.(${
      (await supabase.from('shops').select('id').eq('owner_id', user.id)).data?.map(s => s.id).join(',') || 'null'
    })`)
    .order('last_message_at', { ascending: false });
  return Array.isArray(data) ? (data as ChatConversation[]) : [];
}

export async function getOrCreateConversation(shopId: string): Promise<ChatConversation | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  // Try to find existing
  const { data: existing } = await supabase
    .from('chat_conversations')
    .select('*, buyer:profiles!buyer_id(id,full_name,avatar_url), shop:shops(id,name,logo_url,slug)')
    .eq('buyer_id', user.id)
    .eq('shop_id', shopId)
    .maybeSingle();
  if (existing) return existing as ChatConversation;
  // Create new
  const { data: created } = await supabase
    .from('chat_conversations')
    .insert({ buyer_id: user.id, shop_id: shopId })
    .select('*, buyer:profiles!buyer_id(id,full_name,avatar_url), shop:shops(id,name,logo_url,slug)')
    .maybeSingle();
  return created as ChatConversation | null;
}

export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
  const { data } = await supabase
    .from('chat_messages')
    .select('*, sender:profiles!sender_id(id,full_name,avatar_url)')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(100);
  return Array.isArray(data) ? (data as ChatMessage[]) : [];
}

export async function sendMessage(conversationId: string, body: string): Promise<ChatMessage | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from('chat_messages')
    .insert({ conversation_id: conversationId, sender_id: user.id, body })
    .select('*, sender:profiles!sender_id(id,full_name,avatar_url)')
    .maybeSingle();
  // Update conversation last_message
  await supabase.from('chat_conversations').update({ last_message: body, last_message_at: new Date().toISOString() }).eq('id', conversationId);
  return data as ChatMessage | null;
}

export async function markMessagesRead(conversationId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('chat_messages').update({ is_read: true }).eq('conversation_id', conversationId).neq('sender_id', user.id).eq('is_read', false);
}

// =============================================
// SELLER – STORIES
// =============================================
export async function getMyShopStories(): Promise<Story[]> {
  const shop = await getMyShop();
  if (!shop) return [];
  const { data } = await supabase.from('stories').select('*').eq('shop_id', shop.id).order('created_at', { ascending: false });
  return Array.isArray(data) ? (data as Story[]) : [];
}

export async function createStory(payload: { media_url: string; media_type: 'image' | 'video'; caption?: string }): Promise<Story | null> {
  const shop = await getMyShop();
  if (!shop) return null;
  const expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const { data } = await supabase.from('stories').insert({ ...payload, shop_id: shop.id, expires_at }).select().maybeSingle();
  return data as Story | null;
}

export async function deleteStory(id: string): Promise<void> {
  await supabase.from('stories').delete().eq('id', id);
}

// =============================================
// SELLER – ADS
// =============================================
export async function getMyShopAds(): Promise<Advertisement[]> {
  const shop = await getMyShop();
  if (!shop) return [];
  const { data } = await supabase.from('advertisements').select('*').eq('shop_id', shop.id).order('created_at', { ascending: false });
  return Array.isArray(data) ? (data as Advertisement[]) : [];
}

export async function createAd(payload: {
  title: string;
  description?: string;
  image_url?: string;
  link_url?: string;
  placement: string;
  budget?: number;
  starts_at?: string;
  ends_at?: string;
}): Promise<Advertisement | null> {
  const shop = await getMyShop();
  if (!shop) return null;
  const { data } = await supabase.from('advertisements').insert({ ...payload, shop_id: shop.id, status: 'pending' }).select().maybeSingle();
  return data as Advertisement | null;
}

export async function deleteAd(id: string): Promise<void> {
  await supabase.from('advertisements').delete().eq('id', id);
}

// =============================================
// SELLER – FOLLOWERS
// =============================================
export async function getMyShopFollowers(): Promise<Profile[]> {
  const shop = await getMyShop();
  if (!shop) return [];
  const { data } = await supabase
    .from('shop_followers')
    .select('follower:profiles!follower_id(id,full_name,avatar_url,city,country,created_at)')
    .eq('shop_id', shop.id)
    .order('created_at', { ascending: false });
  return Array.isArray(data) ? data.map((d: { follower: unknown }) => d.follower as Profile).filter(Boolean) : [];
}
