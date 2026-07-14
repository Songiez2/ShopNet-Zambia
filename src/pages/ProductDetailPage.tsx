import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Heart, Share2, MessageCircle, Phone, Mail, MapPin, ChevronLeft,
  ChevronRight, Star, Loader2, CheckCircle, Flag, ShoppingBag, ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ProductCard } from '@/components/common/ProductCard';
import { getProductById, getProducts, toggleFavouriteProduct, createReport } from '@/lib/api';
import type { Product } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const TIER_BADGE: Record<string, { label: string; className: string }> = {
  verified: { label: 'Verified', className: 'verified-badge-green' },
  premium: { label: 'Premium', className: 'verified-badge-blue' },
  gold: { label: 'Gold', className: 'verified-badge-gold' },
  platinum: { label: 'Platinum', className: 'verified-badge-platinum' },
};

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isFavourited, setIsFavourited] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getProductById(id).then(p => {
      setProduct(p);
      if (p?.category_id) {
        getProducts({ categoryId: p.category_id, pageSize: 6 }).then(r =>
          setRelated(r.data.filter(rp => rp.id !== id))
        );
      }
      setLoading(false);
    });
  }, [id]);

  async function handleFavourite() {
    if (!isAuthenticated) { toast.info('Sign in to save favourites'); navigate('/login'); return; }
    if (!product) return;
    const added = await toggleFavouriteProduct(product.id);
    setIsFavourited(added);
    toast.success(added ? 'Added to favourites' : 'Removed from favourites');
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: product?.name, url: window.location.href }).catch(() => null);
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  }

  function handleContact(method: string) {
    if (!isAuthenticated) { toast.info('Sign in to contact sellers'); navigate('/login'); return; }
    const shop = product?.shop;
    if (!shop) return;
    switch (method) {
      case 'whatsapp':
        if (shop.whatsapp) window.open(`https://wa.me/${shop.whatsapp.replace(/\D/g, '')}?text=Hi, I'm interested in: ${product.name}`, '_blank');
        break;
      case 'phone':
        if (shop.phone) window.open(`tel:${shop.phone}`);
        break;
      case 'email':
        if (shop.email) window.open(`mailto:${shop.email}?subject=Enquiry: ${product.name}`);
        break;
    }
  }

  async function handleReport() {
    if (!isAuthenticated) { toast.info('Sign in to report'); return; }
    if (!product) return;
    await createReport({ target_type: 'product', target_id: product.id, reason: 'Inappropriate content' });
    toast.success('Product reported. We will review it shortly.');
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-6">
        <Skeleton className="h-6 w-32 mb-6" />
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-32" />
            <Skeleton className="h-12" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24">
        <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        <p className="text-lg font-medium">Product not found</p>
        <Button variant="ghost" onClick={() => navigate(-1)} className="mt-4">Go back</Button>
      </div>
    );
  }

  const shop = product.shop;
  const tierBadge = shop?.tier ? TIER_BADGE[shop.tier] : null;
  const images = product.images ?? [];
  const hasDiscount = product.discount_price && product.bulk_price && product.discount_price < product.bulk_price;
  const discountPct = hasDiscount ? Math.round((1 - product.discount_price! / product.bulk_price!) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-muted-foreground hover:text-foreground text-sm mb-6">
        <ChevronLeft className="w-4 h-4" /> Back
      </button>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Images */}
        <div>
          <div className="relative aspect-square rounded-xl overflow-hidden bg-muted cursor-pointer" onClick={() => setLightboxOpen(true)}>
            {images[imgIdx] ? (
              <img src={images[imgIdx]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ShoppingBag className="w-16 h-16 text-muted-foreground" />
              </div>
            )}
            {hasDiscount && (
              <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground font-bold">-{discountPct}%</Badge>
            )}
            {images.length > 1 && (
              <>
                <button onClick={e => { e.stopPropagation(); setImgIdx(i => (i - 1 + images.length) % images.length); }} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={e => { e.stopPropagation(); setImgIdx(i => (i + 1) % images.length); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto">
              {images.map((img, i) => (
                <button key={i} onClick={() => setImgIdx(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-colors ${i === imgIdx ? 'border-primary' : 'border-border'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-4">
          {product.category && (
            <Badge variant="secondary" className="text-xs">{product.category.name}</Badge>
          )}
          <h1 className="text-2xl font-bold text-foreground text-balance">{product.name}</h1>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            {product.discount_price ? (
              <>
                <span className="text-3xl font-bold text-primary">K{product.discount_price.toLocaleString()}</span>
                {hasDiscount && <span className="text-lg text-muted-foreground line-through">K{product.bulk_price?.toLocaleString()}</span>}
              </>
            ) : product.bulk_price ? (
              <span className="text-3xl font-bold text-primary">K{product.bulk_price.toLocaleString()}</span>
            ) : (
              <span className="text-xl text-muted-foreground">Contact for price</span>
            )}
          </div>

          {/* Availability */}
          <div className={`inline-flex items-center gap-1.5 text-sm font-medium ${product.is_available ? 'text-primary' : 'text-destructive'}`}>
            <div className={`w-2 h-2 rounded-full ${product.is_available ? 'bg-primary' : 'bg-destructive'}`} />
            {product.is_available ? 'In Stock' : 'Out of Stock'}
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-muted-foreground text-sm leading-relaxed text-pretty">{product.description}</p>
          )}

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.tags.map(tag => (
                <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={handleFavourite} className="border-border">
              <Heart className={`w-4 h-4 ${isFavourited ? 'fill-accent text-accent' : ''}`} />
            </Button>
            <Button variant="outline" size="icon" onClick={handleShare} className="border-border">
              <Share2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleReport} className="ml-auto text-muted-foreground hover:text-destructive">
              <Flag className="w-4 h-4" />
            </Button>
          </div>

          {/* Contact shop */}
          {shop && (
            <div className="rounded-xl border border-border p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted shrink-0">
                  {shop.logo_url ? (
                    <img src={shop.logo_url} alt={shop.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary/10">
                      <span className="font-bold text-primary">{shop.name[0]}</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm truncate">{shop.name}</span>
                    {tierBadge && (
                      <span className={`inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-medium ${tierBadge.className}`}>
                        <CheckCircle className="w-2.5 h-2.5" /> {tierBadge.label}
                      </span>
                    )}
                  </div>
                  {shop.city && <span className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{shop.city}</span>}
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate(`/shops/${shop.id}`)} className="shrink-0 text-primary">
                  <ExternalLink className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="text-xs text-muted-foreground bg-muted rounded-lg p-2">
                Contact seller directly — transactions happen outside ShopNet Zambia
              </div>
              <div className="grid grid-cols-3 gap-2">
                {shop.whatsapp && (
                  <Button size="sm" onClick={() => handleContact('whatsapp')} className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs">
                    <MessageCircle className="w-3.5 h-3.5 mr-1" /> WhatsApp
                  </Button>
                )}
                {shop.phone && (
                  <Button size="sm" variant="outline" onClick={() => handleContact('phone')} className="text-xs border-border">
                    <Phone className="w-3.5 h-3.5 mr-1" /> Call
                  </Button>
                )}
                {shop.email && (
                  <Button size="sm" variant="outline" onClick={() => handleContact('email')} className="text-xs border-border">
                    <Mail className="w-3.5 h-3.5 mr-1" /> Email
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {related.slice(0, 4).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-3xl p-2 bg-black border-0">
          <DialogTitle className="sr-only">Product image</DialogTitle>
          <div className="relative">
            <img src={images[imgIdx]} alt={product.name} className="w-full max-h-[80vh] object-contain rounded-lg" />
            {images.length > 1 && (
              <>
                <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)} className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={() => setImgIdx(i => (i + 1) % images.length)} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
