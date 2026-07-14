import React, { useState } from 'react';
import { useNavigate, useLocation, Outlet, Link } from 'react-router-dom';
import {
  LayoutDashboard, Users, Store, Package, FolderOpen, CreditCard,
  Megaphone, Bell, Flag, BarChart2, ImageIcon, BookOpen, BadgeCheck,
  Wrench, Shield, Settings, Menu, ChevronRight, LogOut, Lock, Home
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/contexts/AuthContext';

// Items marked superAdminOnly are hidden from regular admins
const MENU_GROUPS = [
  {
    label: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/admin', superAdminOnly: false },
      { icon: BarChart2, label: 'Analytics', path: '/admin/analytics', superAdminOnly: false },
    ],
  },
  {
    label: 'Management',
    items: [
      { icon: Users, label: 'Users', path: '/admin/users', superAdminOnly: false },
      { icon: Store, label: 'Shops', path: '/admin/shops', superAdminOnly: false },
      { icon: Package, label: 'Products', path: '/admin/products', superAdminOnly: false },
      { icon: FolderOpen, label: 'Categories', path: '/admin/categories', superAdminOnly: false },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { icon: CreditCard, label: 'Payments', path: '/admin/payments', superAdminOnly: false },
      { icon: Megaphone, label: 'Advertisements', path: '/admin/ads', superAdminOnly: false },
    ],
  },
  {
    label: 'Content',
    items: [
      { icon: Bell, label: 'Notifications', path: '/admin/notifications', superAdminOnly: false },
      { icon: ImageIcon, label: 'Hero Banners', path: '/admin/banners', superAdminOnly: false },
      { icon: BookOpen, label: 'Stories', path: '/admin/stories', superAdminOnly: false },
      { icon: Flag, label: 'Reports', path: '/admin/reports', superAdminOnly: false },
    ],
  },
  {
    label: 'System',
    items: [
      { icon: BadgeCheck, label: 'Verification', path: '/admin/verification', superAdminOnly: false },
      { icon: Wrench, label: 'Maintenance', path: '/admin/maintenance', superAdminOnly: true },
      { icon: Shield, label: 'Security', path: '/admin/security', superAdminOnly: true },
      { icon: Settings, label: 'App Settings', path: '/admin/settings', superAdminOnly: true },
    ],
  },
];

function AdminNav({ onClose }: { onClose?: () => void }) {
  const location = useLocation();
  const { signOut, profile, isSuperAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <TooltipProvider delayDuration={300}>
      <nav className="flex flex-col h-full overflow-y-auto">
        {/* Logo + role badge */}
        <div className="p-4 border-b border-border mb-2">
          {/* Back to Home */}
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors mb-3"
          >
            <Home className="w-3.5 h-3.5" />
            Back to Home
          </Link>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm">Admin Panel</p>
              <p className="text-xs text-muted-foreground">ShopNet Zambia</p>
            </div>
          </div>
          {/* Role indicator */}
          <div className="flex items-center gap-2 mt-2 px-1">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-primary">{profile?.full_name?.[0] ?? 'A'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{profile?.full_name ?? profile?.email ?? 'Admin'}</p>
              {isSuperAdmin ? (
                <Badge className="text-[9px] h-4 px-1.5 bg-primary text-primary-foreground font-bold mt-0.5">
                  ⭐ Super Admin
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-[9px] h-4 px-1.5 mt-0.5">Admin</Badge>
              )}
            </div>
          </div>
        </div>

        {MENU_GROUPS.map(group => {
          // Filter out super-admin-only items for regular admins
          const visibleItems = group.items.filter(item => !item.superAdminOnly || isSuperAdmin);
          // Still show the group label if there are locked items to hint at their existence
          const lockedItems = !isSuperAdmin ? group.items.filter(item => item.superAdminOnly) : [];
          if (visibleItems.length === 0 && lockedItems.length === 0) return null;
          return (
            <div key={group.label} className="mb-2">
              <p className="text-[10px] font-bold uppercase text-muted-foreground px-4 mb-1">{group.label}</p>
              {visibleItems.map(item => {
                const Icon = item.icon;
                const active = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm font-medium transition-colors min-h-10 ${
                      active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1">{item.label}</span>
                    {active && <ChevronRight className="w-3.5 h-3.5" />}
                  </Link>
                );
              })}
              {/* Locked items shown as dimmed with lock icon for regular admins */}
              {lockedItems.map(item => {
                const Icon = item.icon;
                return (
                  <Tooltip key={item.path}>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm font-medium text-muted-foreground/40 cursor-not-allowed select-none min-h-10">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="flex-1">{item.label}</span>
                        <Lock className="w-3 h-3 shrink-0" />
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="right">Super Admin only</TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          );
        })}

        <div className="mt-auto p-4 border-t border-border">
          <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground" onClick={() => signOut().then(() => navigate('/login'))}>
            <LogOut className="w-4 h-4 mr-2" /> Sign Out
          </Button>
        </div>
      </nav>
    </TooltipProvider>
  );
}

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { isSuperAdmin } = useAuth();
  const currentItem = MENU_GROUPS.flatMap(g => g.items).find(item =>
    location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path))
  );

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-border bg-card">
        <AdminNav />
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 overflow-x-hidden flex flex-col">
        {/* Mobile top bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon"><Menu className="w-5 h-5" /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 overflow-y-auto">
              <AdminNav onClose={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2">
            <h1 className="font-semibold text-sm">{currentItem?.label ?? 'Admin'}</h1>
            {isSuperAdmin && currentItem?.superAdminOnly && (
              <Badge className="text-[9px] h-4 px-1.5 bg-primary text-primary-foreground">⭐ Super Admin</Badge>
            )}
          </div>
          <div className="w-9" />
        </div>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
