import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { User, Bell, Heart, Ticket, Settings, ChevronRight, Store, Menu, MessageCircle, Home } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';

const MENU_ITEMS = [
  { icon: User, label: 'My Profile', path: '/dashboard' },
  { icon: Bell, label: 'Notifications', path: '/dashboard/notifications' },
  { icon: MessageCircle, label: 'Messages', path: '/dashboard/messages' },
  { icon: Heart, label: 'Favourites', path: '/dashboard/favourites' },
  { icon: Store, label: 'My Shop', path: '/dashboard/shop' },
  { icon: Ticket, label: 'My Tickets', path: '/dashboard/tickets' },
  { icon: Settings, label: 'Settings', path: '/dashboard/settings' },
];

function SidebarNav({ onClose }: { onClose?: () => void }) {
  const location = useLocation();
  const { profile } = useAuth();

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
      {/* Profile summary */}
      <div className="p-4 border-b border-border mb-2">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={profile?.avatar_url ?? ''} />
            <AvatarFallback className="bg-primary text-primary-foreground">{profile?.full_name?.[0] ?? 'U'}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{profile?.full_name ?? 'User'}</p>
            <p className="text-xs text-muted-foreground capitalize">{profile?.role ?? 'user'}</p>
          </div>
        </div>
      </div>
      {MENU_ITEMS.map(item => {
        const Icon = item.icon;
        const active = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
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

export default function UserDashboardLayout() {
  const location = useLocation();
  const currentItem = MENU_ITEMS.find(item =>
    location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path))
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-0 md:px-4 py-0 md:py-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-56 shrink-0">
          <div className="bg-card rounded-xl border border-border overflow-hidden py-2">
            <SidebarNav />
          </div>
        </aside>

        {/* Mobile header */}
        <div className="flex items-center justify-between px-4 pt-4 md:hidden">
          <h1 className="text-lg font-bold">{currentItem?.label ?? 'Dashboard'}</h1>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SidebarNav onClose={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 px-4 md:px-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
