import React from 'react';
import { TopNav } from './TopNav';
import { BottomNav } from './BottomNav';

interface MainLayoutProps {
  children: React.ReactNode;
  onThemeToggle: () => void;
  isDark: boolean;
}

export function MainLayout({ children, onThemeToggle, isDark }: MainLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen w-full">
      <TopNav onThemeToggle={onThemeToggle} isDark={isDark} />
      <main className="flex-1 min-w-0 pb-16 md:pb-0">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
