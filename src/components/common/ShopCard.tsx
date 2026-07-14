import { Link } from 'react-router-dom';
import { MapPin, Star, Users, CheckCircle, Package } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Shop } from '@/types/types';
import { motion } from 'motion/react';

interface ShopCardProps {
  shop: Shop;
}

const TIER_CONFIG: Record<string, { label: string; className: string }> = {
  verified: { label: 'Verified', className: 'verified-badge-green' },
  premium: { label: 'Premium', className: 'verified-badge-blue' },
  gold: { label: 'Gold', className: 'verified-badge-gold' },
  platinum: { label: 'Platinum', className: 'verified-badge-platinum' },
};

function isShopOpen(businessHours: Shop['business_hours']): boolean {
  if (!businessHours || Object.keys(businessHours).length === 0) return false;
  const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
  const day = days[new Date().getDay()];
  const hours = businessHours[day];
  if (!hours || hours.closed) return false;
  const now = new Date();
  const [openH, openM] = hours.open.split(':').map(Number);
  const [closeH, closeM] = hours.close.split(':').map(Number);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return nowMins >= openH * 60 + openM && nowMins < closeH * 60 + closeM;
}

export function ShopCard({ shop }: ShopCardProps) {
  const tierConfig = shop.tier !== 'free' ? TIER_CONFIG[shop.tier] : null;
  const open = isShopOpen(shop.business_hours);

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.3 }}>
      <Link to={`/shops/${shop.id}`} className="block group">
        <div className="bg-card rounded-xl border border-border overflow-hidden shadow-card hover:shadow-hover transition-shadow duration-200">
          {/* Cover */}
          <div className="h-28 w-full relative overflow-hidden bg-gradient-primary">
            {shop.cover_url && (
              <img src={shop.cover_url} alt={`${shop.name} cover`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            )}
            {/* Open/Closed */}
            {Object.keys(shop.business_hours ?? {}).length > 0 && (
              <div className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${open ? 'bg-primary text-primary-foreground' : 'bg-destructive/80 text-white'}`}>
                {open ? 'Open' : 'Closed'}
              </div>
            )}
          </div>
          {/* Logo + Info */}
          <div className="px-4 pb-4">
            <div className="flex items-end gap-3 -mt-6 mb-3">
              <div className="w-12 h-12 rounded-xl border-2 border-card overflow-hidden bg-muted shrink-0 shadow-sm">
                {shop.logo_url ? (
                  <img src={shop.logo_url} alt={shop.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10">
                    <span className="text-primary font-bold text-lg">{shop.name[0]}</span>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 pt-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-bold text-sm text-foreground truncate text-balance">{shop.name}</h3>
                  {tierConfig && (
                    <Badge className={`text-[10px] px-1.5 py-0.5 gap-0.5 ${tierConfig.className}`}>
                      <CheckCircle className="w-2.5 h-2.5" />
                      {tierConfig.label}
                    </Badge>
                  )}
                </div>
                {shop.category && (
                  <span className="text-xs text-muted-foreground">{shop.category.name}</span>
                )}
              </div>
            </div>
            {/* Location */}
            {shop.city && (
              <div className="flex items-center gap-1 mb-2">
                <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                <span className="text-xs text-muted-foreground truncate">{shop.city}{shop.country ? `, ${shop.country}` : ''}</span>
              </div>
            )}
            {/* Stats */}
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              {shop.rating_avg > 0 && (
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-accent text-accent" />
                  <span>{shop.rating_avg.toFixed(1)} ({shop.rating_count})</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>{shop.followers_count.toLocaleString()} followers</span>
              </div>
              <div className="flex items-center gap-1">
                <Package className="w-3 h-3" />
                <span>{shop.products_count}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
