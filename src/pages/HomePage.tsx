import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Search, ArrowRight, Sparkles, Star, TrendingUp, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from '@/components/common/ProductCard';
import { ShopCard } from '@/components/common/ShopCard';
import {
  getHeroBanners, getActiveStories, getProducts, getShops,
  getCategories, getActiveAds, toggleFavouriteProduct
} from '@/lib/api';
import type { HeroBanner, Story, Product, Shop, Category, Advertisement } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

// ---- Hero Banner Carousel ----
function HeroBannerSection({ banners }: { banners: HeroBanner[] }) {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setCurrent(i => (i + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  if (!banners.length) return null;
  const banner = banners[current];

  return (
    <div className="relative w-full aspect-[16/7] md:aspect-[16/5] overflow-hidden rounded-none md:rounded-xl bg-muted">
      <AnimatePresence mode="wait">
        <motion.div
          key={banner.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <img src={banner.image_url} alt={banner.title ?? ''} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/70" />
        </motion.div>
      </AnimatePresence>
      {/* Text overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8">
        <AnimatePresence mode="wait">
          <motion.div key={`text-${banner.id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
            {banner.title && <h2 className="text-white font-bold text-xl md:text-3xl mb-1 text-balance">{banner.title}</h2>}
            {banner.subtitle && <p className="text-white/80 text-sm md:text-base">{banner.subtitle}</p>}
            {banner.link_url && (
              <Button size="sm" className="mt-3 bg-white text-foreground hover:bg-white/90" onClick={() => navigate(banner.link_url!)}>
                Explore <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* Nav dots */}
      {banners.length > 1 && (
        <>
          <button onClick={() => setCurrent(i => (i - 1 + banners.length) % banners.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 text-white flex items-center justify-center hover:bg-black/50 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => setCurrent(i => (i + 1) % banners.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 text-white flex items-center justify-center hover:bg-black/50 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 right-4 flex gap-1.5">
            {banners.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)} className={`w-1.5 h-1.5 rounded-full transition-all ${i === current ? 'w-4 bg-white' : 'bg-white/50'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---- Story Bar ----
function StoryBar({ stories }: { stories: Story[] }) {
  const [selected, setSelected] = useState<Story | null>(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (!stories.length) return null;

  // Group by shop
  const byShop = stories.reduce<Record<string, Story[]>>((acc, s) => {
    if (!s.shop_id) return acc;
    acc[s.shop_id] = [...(acc[s.shop_id] ?? []), s];
    return acc;
  }, {});

  const shopGroups = Object.entries(byShop).map(([shopId, items]) => ({ shopId, first: items[0], count: items.length }));

  return (
    <div className="overflow-x-auto whitespace-nowrap scrollbar-none py-2 px-4">
      <div className="flex gap-4 w-max">
        {shopGroups.map(({ shopId, first, count }) => (
          <button
            key={shopId}
            onClick={() => navigate(`/stories/${shopId}`)}
            className="flex flex-col items-center gap-1 min-w-[60px]"
          >
            <div className="story-ring">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-muted">
                {first.shop?.logo_url ? (
                  <img src={first.shop.logo_url} alt={first.shop.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10">
                    <span className="text-primary font-bold">{first.shop?.name?.[0] ?? '?'}</span>
                  </div>
                )}
              </div>
            </div>
            <span className="text-xs text-foreground truncate max-w-[60px]">{first.shop?.name ?? 'Shop'}</span>
            {count > 1 && <span className="text-[10px] text-muted-foreground">{count} stories</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---- Category Chips ----
function CategoryChips({ categories }: { categories: Category[] }) {
  return (
    <div className="overflow-x-auto whitespace-nowrap scrollbar-none px-4 pb-2">
      <div className="flex gap-2 w-max">
        <Link to="/categories">
          <Badge variant="secondary" className="px-4 py-2 text-sm cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors">All</Badge>
        </Link>
        {categories.slice(0, 20).map(cat => (
          <Link key={cat.id} to={`/categories/${cat.slug}`}>
            <Badge variant="secondary" className="px-4 py-2 text-sm cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors whitespace-nowrap">
              {cat.name}
            </Badge>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ---- Section Header ----
function SectionHeader({ title, icon: Icon, link }: { title: string; icon?: React.ElementType; link?: string }) {
  return (
    <div className="flex items-center justify-between px-4 mb-4">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-5 h-5 text-primary" />}
        <h2 className="text-lg font-bold text-foreground">{title}</h2>
      </div>
      {link && (
        <Link to={link} className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
          See all <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}

// ---- Product Grid Skeleton ----
function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 px-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="bg-card rounded-xl border border-border overflow-hidden">
          <Skeleton className="aspect-square w-full" />
          <div className="p-3 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- Ad Banner ----
function AdBanner({ ad }: { ad: Advertisement }) {
  if (!ad.image_url) return null;
  return (
    <div className="mx-4 rounded-xl overflow-hidden border border-border">
      <a href={ad.link_url ?? '#'} target={ad.link_url ? '_blank' : '_self'} rel="noreferrer">
        <img src={ad.image_url} alt={ad.title} className="w-full h-28 object-cover" />
      </a>
    </div>
  );
}

// ---- Main Home Page ----
export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [verifiedShops, setVerifiedShops] = useState<Shop[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [bannerAds, setBannerAds] = useState<Advertisement[]>([]);
  const [favourites, setFavourites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [b, s, fp, tp, vs, cats, ads] = await Promise.all([
        getHeroBanners(),
        getActiveStories(),
        getProducts({ featured: true, pageSize: 8 }),
        getProducts({ pageSize: 8 }),
        getShops({ tier: 'verified', pageSize: 8 }),
        getCategories(),
        getActiveAds('homepage_banner'),
      ]);
      setBanners(b);
      setStories(s);
      setFeaturedProducts(fp.data);
      setTrendingProducts(tp.data);
      setVerifiedShops(vs.data);
      setCategories(cats);
      setBannerAds(ads);
      setLoading(false);
    }
    load();
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  }

  async function handleFavourite(productId: string) {
    if (!isAuthenticated) { toast.info('Sign in to save favourites'); navigate('/login'); return; }
    const added = await toggleFavouriteProduct(productId);
    setFavourites(prev => {
      const next = new Set(prev);
      if (added) next.add(productId); else next.delete(productId);
      return next;
    });
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Mobile search hero */}
      <div className="px-4 pt-4 pb-2 md:hidden">
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search shops, products, services..."
            className="pl-9 pr-4 h-11 bg-card border-border text-base"
          />
        </form>
      </div>

      {/* Hero banners */}
      <div className="px-0 md:px-4 md:pt-4">
        {loading ? (
          <Skeleton className="w-full aspect-[16/7] md:aspect-[16/5] md:rounded-xl" />
        ) : (
          <HeroBannerSection banners={banners} />
        )}
      </div>

      <div className="mt-4 space-y-6">
        {/* Stories */}
        {stories.length > 0 && (
          <div>
            <SectionHeader title="Stories" />
            <StoryBar stories={stories} />
          </div>
        )}

        {/* Categories */}
        <div>
          <SectionHeader title="Browse Categories" link="/categories" />
          <CategoryChips categories={categories} />
        </div>

        {/* Featured Products */}
        <div>
          <SectionHeader title="Featured Products" icon={Sparkles} link="/products?featured=true" />
          {loading ? (
            <ProductGridSkeleton />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 px-4">
              {featuredProducts.map(p => (
                <ProductCard key={p.id} product={p} onFavourite={handleFavourite} isFavourited={favourites.has(p.id)} />
              ))}
            </div>
          )}
        </div>

        {/* Ad Banner */}
        {bannerAds[0] && <AdBanner ad={bannerAds[0]} />}

        {/* Verified Shops */}
        <div>
          <SectionHeader title="Verified Businesses" icon={Star} link="/shops?tier=verified" />
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 px-4">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 px-4">
              {verifiedShops.slice(0, 4).map(s => <ShopCard key={s.id} shop={s} />)}
            </div>
          )}
        </div>

        {/* Trending Products */}
        <div>
          <SectionHeader title="Trending Now" icon={TrendingUp} link="/products" />
          {loading ? (
            <ProductGridSkeleton />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 px-4">
              {trendingProducts.map(p => (
                <ProductCard key={p.id} product={p} onFavourite={handleFavourite} isFavourited={favourites.has(p.id)} />
              ))}
            </div>
          )}
        </div>

        {/* CTA: Open a shop */}
        <div className="mx-4 rounded-xl bg-gradient-primary p-6 md:p-8 text-white">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-xl mb-1 text-balance">Open Your Shop on ShopNet Zambia</h3>
              <p className="text-white/80 text-sm text-pretty">Start free. List your products. Connect with thousands of customers across Zambia.</p>
            </div>
            <Button
              className="bg-white font-semibold hover:bg-white/90 shrink-0 text-[hsl(142,59%,26%)]"
              onClick={() => isAuthenticated ? navigate('/dashboard/shop') : navigate('/register')}
            >
              {isAuthenticated ? 'Open My Shop' : 'Get Started Free'} <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>

        {/* Events & Bus tickets quick links */}
        <div className="grid grid-cols-2 gap-3 px-4">
          <Link to="/events" className="bg-card rounded-xl border border-border p-4 hover:border-primary hover:shadow-hover transition-all group">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
              <Star className="w-5 h-5 text-accent" />
            </div>
            <h3 className="font-semibold text-sm mb-1">Events</h3>
            <p className="text-xs text-muted-foreground">Buy event tickets online</p>
          </Link>
          <Link to="/buses" className="bg-card rounded-xl border border-border p-4 hover:border-primary hover:shadow-hover transition-all group">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-semibold text-sm mb-1">Bus Tickets</h3>
            <p className="text-xs text-muted-foreground">Book your bus journey</p>
          </Link>
        </div>

        <div className="h-4" />
      </div>
    </div>
  );
}
