import Link from 'next/link';
import { useRouter } from 'next/router';

const menuGroups = [
  {
    group: 'Main',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: '📊' },
      { href: '/orders/new', label: 'New Order', icon: '🛒' },
    ],
  },
  {
    group: 'Operations',
    items: [
      { href: '/orders', label: 'Orders', icon: '📋' },
      { href: '/tables', label: 'Tables', icon: '🪑' },
      { href: '/kitchen', label: 'Kitchen Display', icon: '👨‍🍳' },
      { href: '/billing', label: 'Billing', icon: '🧾' },
    ],
  },
  {
    group: 'Menu',
    items: [
      { href: '/menu', label: 'Menu Items', icon: '🍽️' },
      { href: '/categories', label: 'Categories', icon: '📂' },
      { href: '/deals', label: 'Deals & Combos', icon: '🎯' },
    ],
  },
  {
    group: 'People',
    items: [
      { href: '/customers', label: 'Customers', icon: '👥' },
      { href: '/users', label: 'User Management', icon: '👤' },
    ],
  },
  {
    group: 'Stock',
    items: [
      { href: '/inventory', label: 'Inventory', icon: '📦' },
    ],
  },
  {
    group: 'Analytics',
    items: [
      { href: '/reports', label: 'Reports', icon: '📈' },
      { href: '/accounts', label: 'Accounts & Expenses', icon: '💸' },
    ],
  },
  {
    group: 'System',
    items: [
      { href: '/settings', label: 'Settings', icon: '⚙️' },
    ],
  },
];

export default function Sidebar({ user, collapsed, onToggle }) {
  const router = useRouter();

  const isActive = (href) =>
    router.pathname === href || (href !== '/dashboard' && router.pathname.startsWith(href));

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-gray-900 text-white flex flex-col z-40 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-700 min-h-[64px]">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍴</span>
            <div>
              <p className="font-bold text-orange-400 text-sm leading-tight">RestoPOS</p>
              <p className="text-xs text-gray-400">Management System</p>
            </div>
          </div>
        )}
        {collapsed && <span className="text-2xl mx-auto">🍴</span>}
        <button
          onClick={onToggle}
          className="text-gray-400 hover:text-white ml-auto flex-shrink-0 text-sm"
        >
          {collapsed ? '▶' : '◀'}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-0.5">
        {menuGroups.map((group) => (
          <div key={group.group} className="mb-1">
            {!collapsed && (
              <p className="px-4 pt-3 pb-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {group.group}
              </p>
            )}
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : ''}
                className={`flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive(item.href)
                    ? 'bg-orange-500 text-white font-medium shadow'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                } ${collapsed ? 'justify-center' : ''}`}
              >
                <span className="text-base flex-shrink-0">{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="px-4 py-4 border-t border-gray-700">
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center font-bold text-sm flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role?.replace('_', ' ') || 'Staff'}</p>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 mx-auto rounded-full bg-orange-500 flex items-center justify-center font-bold text-sm">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
        )}
      </div>
    </aside>
  );
}
