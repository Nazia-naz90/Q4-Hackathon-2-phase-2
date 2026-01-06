'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { authAPI } from '@/lib/authAPI';
import { ModeToggle } from '@/components/mode-toggle';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsAdmin(authAPI.isAdmin());
  }, []);

  const handleLogout = () => {
    authAPI.logout();
    window.location.href = '/login';
  };

  const navItems = [
    { name: 'Tasks', href: '/dashboard' },
    ...(isAdmin ? [{ name: 'Admin Dashboard', href: '/admin' }] : []),
  ];

  return (
    <div className="flex h-screen bg-[#FDFBF7] dark:bg-[#FDFBF7]">
      {/* Sidebar */}
      <div className={`bg-[#4F6F52] text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-16'}`}>
        <div className="p-4 border-b border-[#86A789]">
          <h1 className={`text-xl font-bold ${!isSidebarOpen && 'hidden'}`}>Tropical Tasks</h1>
        </div>
        <nav className="p-2">
          <ul>
            {navItems.map((item) => (
              <li key={item.href} className="mb-1">
                <Link href={item.href}>
                  <Button
                    variant="ghost"
                    className={`w-full justify-start text-white hover:bg-[#86A789] ${
                      pathname === item.href ? 'bg-[#86A789]' : ''
                    } ${!isSidebarOpen && 'justify-center'}`}
                  >
                    <span className={isSidebarOpen ? '' : 'sr-only'}>{item.name}</span>
                  </Button>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="absolute bottom-0 w-full p-4 border-t border-[#86A789]">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full text-white border-white hover:bg-[#86A789]"
          >
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <header className="bg-white dark:bg-[#FDFBF7] shadow-sm p-4 flex justify-between items-center border-b border-[#D2E3C8]">
          <h2 className="text-xl font-semibold text-[#3A3A3A] dark:text-[#3A3A3A]">
            Task Management
          </h2>
          <div className="flex items-center space-x-4">
            <ModeToggle />
            <span className="text-[#3A3A3A] dark:text-[#3A3A3A]">Welcome back!</span>
          </div>
        </header>
        <main className="p-6 bg-[#FDFBF7] dark:bg-[#FDFBF7]">
          {children}
        </main>
      </div>
    </div>
  );
}