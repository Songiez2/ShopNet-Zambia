import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Eye, Users, Package, TrendingUp, ArrowRight, Plus, Store, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { getMyShop, getMyShopProducts } from '@/lib/api';
import type { Shop, Product } from '@/types/types';

const TIER_CONFIG: Record<string, { label: string; className: string; description: string }> = {
  free: { label: 'Free Plan', className: 'bg-muted text-muted-foreground', description: 'Max 3 products, 1 story/day' },
  verified: { label: 'Verified', className: 'verified-badge-green', description: 'Unlimited products & stories' },
  premium: { label: 'Premium', className: 'verified-badge-blue', description: 'Priority placement + ads' },
  gold: { label: 'Gold', className: 'verified-badge-gold', description: 'All Premium benefits' },
  platinum: { label: 'Platinum', className: 'verified-badge-platinum', description: 'All Gold + AI insights' },
};

export default function SellerOverviewPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyShop().then(s => {
      setShop(s);
      if (s) getMyShopProducts(s.id).then(setProducts);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  // No shop yet
  if (!shop) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Store className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-xl font-bold mb-2">Open Your Shop</h2>
        <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">Create your shop profile to start listing products and reaching customers across Zambia.</p>
        <Button onClick={() => navigate('/dashboard/shop/settings')} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" /> Create My Shop
        </Button>
      </div>
    );
  }

  const tier = shop.tier ?? 'free';
  const tierConfig = TIER_CONFIG[tier];
  const productLimit = tier === 'free' ? 3 : Infinity;
  const activeProducts = products.filter(p => p.status === 'active').length;
  const daysUntilExpiry = shop.subscription_expires_at
    ? Math.ceil((new Date(shop.subscription_expires_at).getTime() - Date.now()) / 86400000)
    : null;

  return (
    <div className="space-y-6">
      {/* Subscription status */}
      {tier !== 'free' && daysUntilExpiry !== null && daysUntilExpiry <= 30 && (
        <div className="bg-accent/10 border border-accent/30 rounded-xl p-4 flex items-center justify-between gap-3">
          <p className="text-sm font-medium">
            {daysUntilExpiry <= 0 ? 'Subscription expired!' : `Subscription expires in ${daysUntilExpiry} day${daysUntilExpiry !== 1 ? 's' : ''}`}
          </p>
          <Button size="sm" onClick={() => navigate('/dashboard/shop/verification')} className="bg-accent text-accent-foreground hover:bg-accent/90">
            Renew
          </Button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { icon: Eye, label: 'Profile Views', value: shop.views_count.toLocaleString(), color: 'text-primary' },
          { icon: Package, label: 'Active Products', value: `${activeProducts}${productLimit !== Infinity ? `/${productLimit}` : ''}`, color: 'text-accent' },
          { icon: Users, label: 'Followers', value: shop.followers_count.toLocaleString(), color: 'text-primary' },
          { icon: TrendingUp, label: 'Avg Rating', value: shop.rating_avg > 0 ? `${shop.rating_avg.toFixed(1)} ★` : 'No ratings', color: 'text-accent' },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="h-full">
              <CardContent className="pt-4">
                <Icon className={`w-5 h-5 mb-2 ${stat.color}`} />
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Tier card */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge className={tierConfig.className}>{tierConfig.label}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{tierConfig.description}</p>
              {shop.subscription_expires_at && (
                <p className="text-xs text-muted-foreground mt-1">Expires: {new Date(shop.subscription_expires_at).toLocaleDateString()}</p>
              )}
            </div>
            {tier === 'free' && (
              <Button onClick={() => navigate('/dashboard/shop/verification')} className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0">
                Upgrade <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {[
          { label: 'Add Product', icon: Plus, path: '/dashboard/shop/products', disabled: tier === 'free' && activeProducts >= 3 },
          { label: 'Create Story', icon: BookOpen, path: '/dashboard/shop/stories', disabled: false },
          { label: 'View Analytics', icon: TrendingUp, path: '/dashboard/shop/analytics', disabled: false },
        ].map(action => {
          const Icon = action.icon;
          return (
            <Button
              key={action.label}
              variant="outline"
              className="h-16 flex-col gap-1 border-border"
              onClick={() => navigate(action.path)}
              disabled={action.disabled}
            >
              <Icon className="w-5 h-5 text-primary" />
              <span className="text-xs">{action.label}</span>
            </Button>
          );
        })}
      </div>

      {/* Recent products */}
      {products.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Recent Products</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/shop/products')} className="text-primary">
              See all <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {products.slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted shrink-0">
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Package className="w-4 h-4 text-muted-foreground" /></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.bulk_price ? `K${p.bulk_price.toLocaleString()}` : 'No price'}</p>
                  </div>
                  <Badge className={p.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'} variant="secondary">
                    {p.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}


