import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Grid3x3, Bell, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const TABS = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: Search, label: 'Search', path: '/search' },
  { icon: Grid3x3, label: 'Categories', path: '/categories' },
  { icon: Bell, label: 'Alerts', path: '/notifications', auth: true },
  { icon: User, label: 'Profile', path: '/dashboard', auth: true },
];

export function BottomNav() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-border md:hidden">
      <div className="flex items-center justify-around py-2">
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.path;
          const dest = (tab.auth && !isAuthenticated) ? '/login' : tab.path;
          return (
            <Link
              key={tab.path}
              to={dest}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg min-h-12 justify-center transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
              <span className={`text-[10px] font-medium ${isActive ? 'text-primary' : ''}`}>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
