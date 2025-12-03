import React from 'react';
import { Header } from './Header';

interface LayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
}

export function Layout({ children, showHeader = true }: LayoutProps) {
  return (
    <div className="min-h-screen bg-dark-bg-primary">
      {showHeader && <Header />}
      <main>{children}</main>
    </div>
  );
}
