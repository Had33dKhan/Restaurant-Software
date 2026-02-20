import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Sidebar from './Sidebar';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/orders': 'Orders',
  '/orders/new': 'New Order',
  '/tables': 'Table Management',
  '/kitchen': 'Kitchen Display',
  '/billing': 'Billing',
  '/menu': 'Menu Items',
  '/categories': 'Categories',
  '/customers': 'Customers',
  '/users': 'User Management',
  '/inventory': 'Inventory',
  '/reports': 'Reports & Analytics',
  '/settings': 'Settings',
};

export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.user) setUser(data.user);
        else router.push('/auth/login');
      })
      .catch(() => router.push('/auth/login'));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/auth/login');
  };

  const pageTitle = pageTitles[router.pathname] || 'Dashboard';

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar user={user} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <div className={`flex-1 flex flex-col transition-all duration-300 ${collapsed ? 'ml-16' : 'ml-64'}`}>
        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-6 h-16 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <h1 className="text-lg font-semibold text-gray-800">{pageTitle}</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 hidden sm:block">
              {new Date().toLocaleDateString('en-PK', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
