import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import IntersectObserver from '@/components/common/IntersectObserver';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { MainLayout } from '@/components/layouts/MainLayout';

// Public pages
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import SearchPage from '@/pages/SearchPage';
import CategoriesPage from '@/pages/CategoriesPage';
import ProductDetailPage from '@/pages/ProductDetailPage';
import ShopProfilePage from '@/pages/ShopProfilePage';
import BusTicketsPage from '@/pages/BusTicketsPage';
import EventTicketsPage from '@/pages/EventTicketsPage';
import NotFound from '@/pages/NotFound';

// User dashboard
import UserDashboardLayout from '@/pages/dashboard/UserDashboardLayout';
import ProfilePage from '@/pages/dashboard/ProfilePage';
import NotificationsPage from '@/pages/dashboard/NotificationsPage';
import MessagesPage from '@/pages/dashboard/MessagesPage';
import FavouritesPage from '@/pages/dashboard/FavouritesPage';
import TicketsPage from '@/pages/dashboard/TicketsPage';
import SettingsPage from '@/pages/dashboard/SettingsPage';

// Seller dashboard
import SellerDashboardLayout from '@/pages/seller/SellerDashboardLayout';
import SellerOverviewPage from '@/pages/seller/SellerOverviewPage';
import SellerProductsPage from '@/pages/seller/SellerProductsPage';
import SellerStoriesPage from '@/pages/seller/SellerStoriesPage';
import SellerAdsPage from '@/pages/seller/SellerAdsPage';
import SellerFollowersPage from '@/pages/seller/SellerFollowersPage';
import SellerAnalyticsPage from '@/pages/seller/SellerAnalyticsPage';
import SellerVerificationPage from '@/pages/seller/SellerVerificationPage';
import SellerShopSettingsPage from '@/pages/seller/SellerShopSettingsPage';

// Admin dashboard
import AdminLayout from '@/pages/admin/AdminLayout';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminShopsPage from '@/pages/admin/AdminShopsPage';
import AdminVerificationPage from '@/pages/admin/AdminVerificationPage';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage';

// Lazy-loaded admin pages (simple inline implementations)
import AdminProductsPage from '@/pages/admin/AdminProductsPage';
import AdminCategoriesPage from '@/pages/admin/AdminCategoriesPage';
import AdminPaymentsPage from '@/pages/admin/AdminPaymentsPage';
import AdminAdsPage from '@/pages/admin/AdminAdsPage';
import AdminNotificationsPage from '@/pages/admin/AdminNotificationsPage';
import AdminBannersPage from '@/pages/admin/AdminBannersPage';
import AdminStoriesPage from '@/pages/admin/AdminStoriesPage';
import AdminReportsPage from '@/pages/admin/AdminReportsPage';
import AdminAnalyticsPage from '@/pages/admin/AdminAnalyticsPage';
import AdminMaintenancePage from '@/pages/admin/AdminMaintenancePage';
import AdminSecurityPage from '@/pages/admin/AdminSecurityPage';

// Theme-aware MainLayout wrapper
function PublicLayout() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  function toggleTheme() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  }
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const dark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setIsDark(dark);
    document.documentElement.classList.toggle('dark', dark);
  }, []);
  return (
    <MainLayout onThemeToggle={toggleTheme} isDark={isDark}>
      <Outlet />
    </MainLayout>
  );
}

// Guard: redirect unauthenticated users to login
function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

// Guard: redirect non-admins
function AdminRoute() {
  const { isAdmin, isSuperAdmin, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!isAdmin && !isSuperAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}

// Guard: super_admin only — blocks regular admins from System settings pages
function SuperAdminRoute() {
  const { isSuperAdmin, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!isSuperAdmin) return <Navigate to="/admin" replace />;
  return <Outlet />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public pages — wrapped in MainLayout */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:slug" element={<CategoriesPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/shops/:id" element={<ShopProfilePage />} />
        <Route path="/bus-tickets" element={<BusTicketsPage />} />
        <Route path="/event-tickets" element={<EventTicketsPage />} />
      </Route>

      {/* Protected user dashboard */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<UserDashboardLayout />}>
          <Route index element={<ProfilePage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="favourites" element={<FavouritesPage />} />
          <Route path="tickets" element={<TicketsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Seller dashboard */}
        <Route path="/dashboard/shop" element={<SellerDashboardLayout />}>
          <Route index element={<SellerOverviewPage />} />
          <Route path="overview" element={<SellerOverviewPage />} />
          <Route path="products" element={<SellerProductsPage />} />
          <Route path="stories" element={<SellerStoriesPage />} />
          <Route path="ads" element={<SellerAdsPage />} />
          <Route path="followers" element={<SellerFollowersPage />} />
          <Route path="analytics" element={<SellerAnalyticsPage />} />
          <Route path="verification" element={<SellerVerificationPage />} />
          <Route path="settings" element={<SellerShopSettingsPage />} />
        </Route>
      </Route>

      {/* Admin dashboard */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="analytics" element={<AdminAnalyticsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="shops" element={<AdminShopsPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="ads" element={<AdminAdsPage />} />
          <Route path="notifications" element={<AdminNotificationsPage />} />
          <Route path="banners" element={<AdminBannersPage />} />
          <Route path="stories" element={<AdminStoriesPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="verification" element={<AdminVerificationPage />} />
          {/* Super Admin only routes */}
          <Route element={<SuperAdminRoute />}>
            <Route path="maintenance" element={<AdminMaintenancePage />} />
            <Route path="security" element={<AdminSecurityPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <IntersectObserver />
        <AppRoutes />
        <Toaster />
      </AuthProvider>
    </Router>
  );
};

export default App;
