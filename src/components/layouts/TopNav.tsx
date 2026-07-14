import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Bell, Menu, Sun, Moon, ShoppingBag, ChevronDown, LogOut, User, Store, Ticket, Heart, Settings, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useAuth } from '@/contexts/AuthContext';

interface TopNavProps {
  onThemeToggle: () => void;
  isDark: boolean;
}

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Products', path: '/search' },
  { label: 'Categories', path: '/categories' },
  { label: 'Event Tickets', path: '/event-tickets' },
  { label: 'Bus Tickets', path: '/bus-tickets' },
];

export function TopNav({ onThemeToggle, isDark }: TopNavProps) {
  const { user, profile, signOut, isAdmin, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  }

  const initials = profile?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() ?? (user?.email?.[0]?.toUpperCase() ?? 'U');

  return (
    <header className="sticky top-0 z-50 w-full bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-3">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-foreground hidden sm:block text-lg">ShopNet</span>
          <span className="text-primary font-bold hidden sm:block text-lg">ZM</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 ml-2">
          {NAV_LINKS.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                location.pathname === link.path
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md ml-auto lg:ml-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search shops, products..."
              className="pl-9 pr-4 h-9 bg-muted border-0 focus-visible:ring-1 focus-visible:ring-primary text-sm"
            />
          </div>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          {/* Theme toggle */}
          <Button variant="ghost" size="icon" onClick={onThemeToggle} className="w-9 h-9">
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative w-9 h-9" onClick={() => navigate('/dashboard/notifications')}>
                <Bell className="w-4 h-4" />
              </Button>

              {/* User menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 px-2 h-9">
                    <Avatar className="w-7 h-7">
                      <AvatarImage src={profile?.avatar_url ?? ''} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">{initials}</AvatarFallback>
                    </Avatar>
                    <ChevronDown className="w-3 h-3 text-muted-foreground hidden sm:block" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <div className="px-3 py-2">
                    <p className="font-medium text-sm">{profile?.full_name ?? 'User'}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard')}>
                    <User className="w-4 h-4 mr-2" /> My Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard/shop')}>
                    <Store className="w-4 h-4 mr-2" /> My Shop
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard/favourites')}>
                    <Heart className="w-4 h-4 mr-2" /> Favourites
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard/tickets')}>
                    <Ticket className="w-4 h-4 mr-2" /> My Tickets
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}>
                    <Settings className="w-4 h-4 mr-2" /> Settings
                  </DropdownMenuItem>
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate('/admin')}>
                        <Shield className="w-4 h-4 mr-2 text-primary" /> Admin Dashboard
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut} className="text-destructive">
                    <LogOut className="w-4 h-4 mr-2" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')} className="hidden sm:flex">
                Sign In
              </Button>
              <Button size="sm" onClick={() => navigate('/register')} className="bg-primary text-primary-foreground hover:bg-primary/90">
                Join Free
              </Button>
            </div>
          )}

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden w-9 h-9">
                <Menu className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-sidebar w-72">
              <div className="flex items-center gap-2 mb-8 mt-2">
                <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-sidebar-foreground text-lg">ShopNet ZM</span>
              </div>
              <nav className="flex flex-col gap-1">
                {NAV_LINKS.map(link => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors min-h-12 flex items-center ${
                      location.pathname === link.path
                        ? 'bg-sidebar-primary text-white'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              {!isAuthenticated && (
                <div className="mt-8 flex flex-col gap-2">
                  <Button variant="ghost" className="border border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent" onClick={() => { navigate('/login'); setMobileOpen(false); }}>
                    Sign In
                  </Button>
                  <Button className="bg-sidebar-primary text-white hover:bg-sidebar-primary/90" onClick={() => { navigate('/register'); setMobileOpen(false); }}>
                    Join Free
                  </Button>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
