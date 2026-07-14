import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin, Phone, Mail, Globe, MessageCircle, Star, Users, Package,
  ChevronLeft, Clock, CheckCircle, QrCode, Share2, Heart, Flag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ProductCard } from '@/components/common/ProductCard';
import { getShopById, getProducts, getShopReviews, isFollowingShop, followShop, unfollowShop, getShopCoupons, getShopFlashSales } from '@/lib/api';
import type { Shop, Product, Review, Coupon, FlashSale } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const DAY_LABELS: Record<string, string> = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };

const TIER_CONFIG: Record<string, { label: string; className: string }> = {
  verified: { label: 'Verified', className: 'verified-badge-green' },
  premium: { label: 'Premium', className: 'verified-badge-blue' },
  gold: { label: 'Gold', className: 'verified-badge-gold' },
  platinum: { label: 'Platinum', className: 'verified-badge-platinum' },
};

function CountdownTimer({ endsAt }: { endsAt: string }) {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    const tick = () => {
      const diff = new Date(endsAt).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft('Ended'); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h}h ${m}m ${s}s`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  return <span className="text-accent font-bold">{timeLeft}</span>;
}

export default function ShopProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [flashSales, setFlashSales] = useState<FlashSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      getShopById(id),
      getProducts({ shopId: id, pageSize: 12 }),
      getShopReviews(id),
      getShopCoupons(id),
      getShopFlashSales(id),
      isAuthenticated ? isFollowingShop(id) : Promise.resolve(false),
    ]).then(([s, p, r, c, f, isF]) => {
      setShop(s);
      setProducts(p.data);
      setReviews(r);
      setCoupons(c);
      setFlashSales(f);
      setFollowing(isF);
      setLoading(false);
    });
  }, [id, isAuthenticated]);

  async function handleFollow() {
    if (!isAuthenticated) { toast.info('Sign in to follow shops'); navigate('/login'); return; }
    if (!shop) return;
    setFollowLoading(true);
    if (following) {
      await unfollowShop(shop.id);
      setFollowing(false);
      toast.success('Unfollowed');
    } else {
      await followShop(shop.id);
      setFollowing(true);
      toast.success('Following shop! You\'ll get updates from this shop.');
    }
    setFollowLoading(false);
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: shop?.name, url: window.location.href }).catch(() => null);
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied');
    }
  }

  function isOpenNow(): boolean {
    if (!shop?.business_hours || Object.keys(shop.business_hours).length === 0) return false;
    const dayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
    const day = dayKeys[new Date().getDay()];
    const hours = shop.business_hours[day];
    if (!hours || hours.closed) return false;
    const now = new Date();
    const [openH, openM] = hours.open.split(':').map(Number);
    const [closeH, closeM] = hours.close.split(':').map(Number);
    const nowMins = now.getHours() * 60 + now.getMinutes();
    return nowMins >= openH * 60 + openM && nowMins < closeH * 60 + closeM;
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <Skeleton className="h-48 w-full" />
        <div className="px-4 py-6 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
          <Skeleton className="h-24" />
        </div>
      </div>
    );
  }

  if (!shop) {
    return <div className="text-center py-24 text-muted-foreground">Shop not found</div>;
  }

  const tierConfig = shop.tier !== 'free' ? TIER_CONFIG[shop.tier] : null;
  const openNow = isOpenNow();

  return (
    <div className="max-w-5xl mx-auto">
      {/* Cover */}
      <div className="relative h-48 md:h-64 bg-gradient-primary overflow-hidden">
        {shop.cover_url && <img src={shop.cover_url} alt="Shop cover" className="w-full h-full object-cover" />}
        <div className="absolute inset-0 bg-black/20" />
        <button onClick={() => navigate(-1)} className="absolute top-4 left-4 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="absolute top-4 right-4 flex gap-2">
          <button onClick={handleShare} className="w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
        {/* Open/Closed badge */}
        {Object.keys(shop.business_hours ?? {}).length > 0 && (
          <div className={`absolute bottom-4 right-4 text-xs font-bold px-3 py-1 rounded-full ${openNow ? 'bg-primary text-primary-foreground' : 'bg-destructive/80 text-white'}`}>
            {openNow ? 'Open Now' : 'Closed'}
          </div>
        )}
      </div>

      {/* Shop header */}
      <div className="px-4 -mt-12 mb-4 relative">
        <div className="flex items-end gap-4">
          <div className="w-20 h-20 rounded-xl border-4 border-card overflow-hidden bg-muted shadow-md shrink-0">
            {shop.logo_url ? (
              <img src={shop.logo_url} alt={shop.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary/10">
                <span className="text-primary font-bold text-2xl">{shop.name[0]}</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 pt-10">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-foreground text-balance">{shop.name}</h1>
              {tierConfig && (
                <Badge className={`gap-0.5 ${tierConfig.className}`}>
                  <CheckCircle className="w-3 h-3" /> {tierConfig.label}
                </Badge>
              )}
            </div>
            {shop.category && <p className="text-sm text-muted-foreground">{shop.category.name}</p>}
          </div>
        </div>
      </div>

      {/* Stats + Follow */}
      <div className="px-4 mb-6">
        <div className="flex items-center gap-4 mb-4 flex-wrap">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Star className="w-4 h-4 fill-accent text-accent" />
            <span>{shop.rating_avg.toFixed(1)} ({shop.rating_count} reviews)</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{shop.followers_count.toLocaleString()} followers</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Package className="w-4 h-4" />
            <span>{shop.products_count} products</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleFollow}
            disabled={followLoading}
            className={following ? 'border-border' : 'bg-primary text-primary-foreground hover:bg-primary/90'}
            variant={following ? 'outline' : 'default'}
            size="sm"
          >
            <Heart className={`w-4 h-4 mr-1.5 ${following ? 'fill-primary text-primary' : ''}`} />
            {following ? 'Following' : 'Follow Shop'}
          </Button>
          {shop.whatsapp && (
            <Button size="sm" variant="outline" className="border-border" onClick={() => window.open(`https://wa.me/${shop.whatsapp!.replace(/\D/g, '')}`, '_blank')}>
              <MessageCircle className="w-4 h-4 mr-1.5" /> WhatsApp
            </Button>
          )}
          {shop.phone && (
            <Button size="sm" variant="outline" className="border-border" onClick={() => window.open(`tel:${shop.phone}`)}>
              <Phone className="w-4 h-4 mr-1.5" /> Call
            </Button>
          )}
        </div>
      </div>

      {/* Flash Sales */}
      {flashSales.length > 0 && (
        <div className="mx-4 mb-6 rounded-xl bg-accent/10 border border-accent/30 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Badge className="bg-accent text-accent-foreground text-xs">Flash Sale</Badge>
          </div>
          {flashSales.map(sale => (
            <div key={sale.id}>
              <p className="font-semibold text-sm">{sale.title}</p>
              {sale.discount_percent && <p className="text-sm text-muted-foreground">{sale.discount_percent}% off · Ends in <CountdownTimer endsAt={sale.ends_at} /></p>}
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="products" className="px-4">
        <TabsList className="mb-4">
          <TabsTrigger value="products">Products ({products.length})</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
          {coupons.length > 0 && <TabsTrigger value="coupons">Coupons</TabsTrigger>}
        </TabsList>

        <TabsContent value="products">
          {products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No products listed yet</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="about">
          <div className="space-y-6">
            {shop.description && (
              <div>
                <h3 className="font-semibold mb-2">About</h3>
                <p className="text-sm text-muted-foreground text-pretty">{shop.description}</p>
              </div>
            )}
            {/* Contact Info */}
            <div>
              <h3 className="font-semibold mb-3">Contact Information</h3>
              <div className="space-y-2">
                {shop.phone && <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-muted-foreground" /><a href={`tel:${shop.phone}`} className="text-primary hover:underline">{shop.phone}</a></div>}
                {shop.email && <div className="flex items-center gap-2 text-sm"><Mail className="w-4 h-4 text-muted-foreground" /><a href={`mailto:${shop.email}`} className="text-primary hover:underline">{shop.email}</a></div>}
                {shop.website && <div className="flex items-center gap-2 text-sm"><Globe className="w-4 h-4 text-muted-foreground" /><a href={shop.website} target="_blank" rel="noreferrer" className="text-primary hover:underline">{shop.website}</a></div>}
                {shop.address && <div className="flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-muted-foreground" /><span>{shop.address}{shop.city ? `, ${shop.city}` : ''}</span></div>}
              </div>
            </div>
            {/* Business Hours */}
            {shop.business_hours && Object.keys(shop.business_hours).length > 0 && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2"><Clock className="w-4 h-4" /> Business Hours</h3>
                <div className="space-y-1.5">
                  {DAYS.map(day => {
                    const hours = shop.business_hours?.[day];
                    return (
                      <div key={day} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground w-24">{DAY_LABELS[day]}</span>
                        <span className={hours?.closed ? 'text-destructive' : 'font-medium'}>
                          {hours?.closed ? 'Closed' : hours ? `${hours.open} – ${hours.close}` : '–'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="reviews">
          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map(review => (
                <div key={review.id} className="bg-card rounded-xl border border-border p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={review.user?.avatar_url ?? ''} />
                      <AvatarFallback>{review.user?.full_name?.[0] ?? 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{review.user?.full_name ?? 'Anonymous'}</p>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-accent text-accent' : 'text-muted'}`} />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">{new Date(review.created_at).toLocaleDateString()}</span>
                  </div>
                  {review.comment && <p className="text-sm text-muted-foreground text-pretty">{review.comment}</p>}
                  {review.owner_reply && (
                    <div className="mt-3 pl-4 border-l-2 border-primary/30">
                      <p className="text-xs text-primary font-medium mb-0.5">Shop owner replied:</p>
                      <p className="text-xs text-muted-foreground">{review.owner_reply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Star className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No reviews yet. Be the first to review!</p>
            </div>
          )}
        </TabsContent>

        {coupons.length > 0 && (
          <TabsContent value="coupons">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {coupons.map(coupon => (
                <div key={coupon.id} className="bg-card rounded-xl border border-dashed border-primary p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className="bg-primary text-primary-foreground font-mono text-sm">{coupon.code}</Badge>
                    <span className="text-xl font-bold text-accent">{coupon.discount_percent}% OFF</span>
                  </div>
                  {coupon.expires_at && (
                    <p className="text-xs text-muted-foreground">Expires: {new Date(coupon.expires_at).toLocaleDateString()}</p>
                  )}
                  {coupon.max_uses && (
                    <p className="text-xs text-muted-foreground">{coupon.used_count}/{coupon.max_uses} uses</p>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>
        )}
      </Tabs>
      <div className="h-8" />
    </div>
  );
}
