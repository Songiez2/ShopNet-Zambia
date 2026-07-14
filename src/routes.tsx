// routes.tsx — route config used by App.tsx
// Actual route tree is defined directly in App.tsx with nested layouts.
// This file is kept for compatibility with any route-config consumers.
export interface RouteConfig {
  name: string;
  path: string;
  public?: boolean;
}

export const routes: RouteConfig[] = [
  { name: 'Home', path: '/', public: true },
  { name: 'Login', path: '/login', public: true },
  { name: 'Register', path: '/register', public: true },
  { name: 'Search', path: '/search', public: true },
  { name: 'Categories', path: '/categories', public: true },
  { name: 'Product Detail', path: '/products/:id', public: true },
  { name: 'Shop Profile', path: '/shops/:id', public: true },
  { name: 'Bus Tickets', path: '/bus-tickets', public: true },
  { name: 'Event Tickets', path: '/event-tickets', public: true },
  { name: 'User Dashboard', path: '/dashboard' },
  { name: 'Seller Dashboard', path: '/dashboard/shop' },
  { name: 'Admin Dashboard', path: '/admin' },
];
