import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard, Package, BookOpen, BarChart2, Megaphone,
  BadgeCheck, Store, Settings, Users, Menu, ChevronRight, Home
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { getMyShop } from '@/lib/api';
import type { Shop } from '@/types/types';

const MENU = [
  { icon: LayoutDashboard, label: 'Overview', path: '/dashboard/shop' },
  { icon: Package, label: 'Products', path: '/dashboard/shop/products' },
  { icon: BookOpen, label: 'Stories', path: '/dashboard/shop/stories' },
  { icon: BarChart2, label: 'Analytics', path: '/dashboard/shop/analytics' },
  { icon: Megaphone, label: 'Advertisements', path: '/dashboard/shop/ads' },
  { icon: Users, label: 'Followers', path: '/dashboard/shop/followers' },
  { icon: BadgeCheck, label: 'Verification', path: '/dashboard/shop/verification' },
  { icon: Settings, label: 'Shop Settings', path: '/dashboard/shop/settings' },
];

const TIER_CONFIG: Record<string, { label: string; className: string }> = {
  free: { label: 'Free', className: 'bg-muted text-muted-foreground' },
  verified: { label: 'Verified', className: 'verified-badge-green' },
  premium: { label: 'Premium', className: 'verified-badge-blue' },
  gold: { label: 'Gold', className: 'verified-badge-gold' },
  platinum: { label: 'Platinum', className: 'verified-badge-platinum' },
};

function SellerSidebarNav({ shop, onClose }: { shop: Shop | null; onClose?: () => void }) {
  const location = useLocation();
  const tierConfig = shop?.tier ? TIER_CONFIG[shop.tier] : null;

  return (
    <nav className="flex flex-col h-full">
      {/* Back to Home */}
      <div className="px-3 pt-3 pb-1">
        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          Back to Home
        </Link>
      </div>
      <div className="p-4 border-b border-border mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted shrink-0">
            {shop?.logo_url ? (
              <img src={shop.logo_url} alt={shop.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary/10">
                <Store className="w-5 h-5 text-primary" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{shop?.name ?? 'My Shop'}</p>
            {tierConfig && <Badge className={`text-[10px] ${tierConfig.className}`}>{tierConfig.label}</Badge>}
          </div>
        </div>
      </div>
      {MENU.map(item => {
        const Icon = item.icon;
        const active = location.pathname === item.path || (item.path !== '/dashboard/shop' && location.pathname.startsWith(item.path));
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={`flex items-center justify-between px-4 py-3 mx-2 rounded-lg text-sm font-medium transition-colors min-h-12 ${
              active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <div className="flex items-center gap-3">
              <Icon className="w-4 h-4" />
              {item.label}
            </div>
            {active && <ChevronRight className="w-4 h-4" />}
          </Link>
        );
      })}
    </nav>
  );
}

export default function SellerDashboardLayout() {
  const [shop, setShop] = useState<Shop | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => { getMyShop().then(setShop); }, []);

  const currentItem = MENU.find(item =>
    location.pathname === item.path || (item.path !== '/dashboard/shop' && location.pathname.startsWith(item.path))
  );

  return (
    <div className="max-w-6xl mx-auto px-0 md:px-4 py-0 md:py-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-56 shrink-0">
          <div className="bg-card rounded-xl border border-border overflow-hidden py-2 sticky top-20">
            <SellerSidebarNav shop={shop} />
          </div>
        </aside>

        {/* Mobile header */}
        <div className="flex items-center justify-between px-4 pt-4 md:hidden">
          <h1 className="text-lg font-bold">{currentItem?.label ?? 'Shop Dashboard'}</h1>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon"><Menu className="w-5 h-5" /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SellerSidebarNav shop={shop} onClose={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 px-4 md:px-0">
          <Outlet context={{ shop, setShop }} />
        </div>
      </div>
    </div>
  );
}
