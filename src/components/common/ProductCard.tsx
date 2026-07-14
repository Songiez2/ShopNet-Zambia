import { Link } from 'react-router-dom';
import { Heart, Share2, Eye, CheckCircle, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Product } from '@/types/types';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
  onFavourite?: (id: string) => void;
  isFavourited?: boolean;
}

const TIER_BADGE: Record<string, { label: string; className: string }> = {
  verified: { label: 'Verified', className: 'verified-badge-green' },
  premium: { label: 'Premium', className: 'verified-badge-blue' },
  gold: { label: 'Gold', className: 'verified-badge-gold' },
  platinum: { label: 'Platinum', className: 'verified-badge-platinum' },
};

export function ProductCard({ product, onFavourite, isFavourited }: ProductCardProps) {
  const mainImage = product.images?.[0];
  const tierBadge = product.shop?.tier ? TIER_BADGE[product.shop.tier] : null;
  const hasDiscount = product.discount_price && product.bulk_price && product.discount_price < product.bulk_price;
  const discountPct = hasDiscount ? Math.round((1 - product.discount_price! / product.bulk_price!) * 100) : 0;

  function handleShare(e: React.MouseEvent) {
    e.preventDefault();
    if (navigator.share) {
      navigator.share({ title: product.name, url: window.location.origin + `/products/${product.id}` }).catch(() => null);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="group"
    >
      <Link to={`/products/${product.id}`} className="block">
        <div className="bg-card rounded-xl border border-border overflow-hidden shadow-card hover:shadow-hover transition-shadow duration-200">
          {/* Image */}
          <div className="aspect-square w-full overflow-hidden relative bg-muted">
            {mainImage ? (
              <img src={mainImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Eye className="w-8 h-8 text-muted-foreground" />
              </div>
            )}
            {/* Discount badge */}
            {hasDiscount && (
              <div className="absolute top-2 left-2">
                <Badge className="bg-accent text-accent-foreground text-xs font-bold">-{discountPct}%</Badge>
              </div>
            )}
            {/* Favourite button */}
            {onFavourite && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 w-8 h-8 bg-card/80 hover:bg-card backdrop-blur-sm rounded-full"
                onClick={e => { e.preventDefault(); onFavourite(product.id); }}
              >
                <Heart className={`w-4 h-4 ${isFavourited ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
              </Button>
            )}
          </div>
          {/* Info */}
          <div className="p-3">
            <h3 className="font-semibold text-sm text-foreground line-clamp-2 mb-1 text-balance">{product.name}</h3>
            {/* Price */}
            <div className="flex items-baseline gap-2 mb-2">
              {product.discount_price ? (
                <>
                  <span className="font-bold text-primary text-base">K{product.discount_price.toLocaleString()}</span>
                  {hasDiscount && <span className="text-xs text-muted-foreground line-through">K{product.bulk_price?.toLocaleString()}</span>}
                </>
              ) : product.bulk_price ? (
                <span className="font-bold text-primary text-base">K{product.bulk_price.toLocaleString()}</span>
              ) : (
                <span className="text-sm text-muted-foreground">Contact for price</span>
              )}
            </div>
            {/* Shop info */}
            {product.shop && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="text-xs text-muted-foreground truncate">{product.shop.name}</span>
                  {tierBadge && (
                    <span className={`inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-medium ${tierBadge.className}`}>
                      <CheckCircle className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
                <button
                  onClick={handleShare}
                  className="text-muted-foreground hover:text-primary transition-colors"
                  aria-label="Share product"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {(product.shop?.rating_avg ?? 0) > 0 && (
              <div className="flex items-center gap-1 mt-1">
                <Star className="w-3 h-3 fill-accent text-accent" />
                <span className="text-xs text-muted-foreground">{product.shop?.rating_avg?.toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
