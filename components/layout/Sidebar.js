import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  LayoutDashboard,
  ShoppingCart,
  ClipboardList,
  Armchair,
  ChefHat,
  Receipt,
  UtensilsCrossed,
  FolderOpen,
  Users,
  UserCog,
  Package,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';

const menuGroups = [
  {
    group: 'Main',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/orders/new', label: 'New Order', icon: ShoppingCart },
    ],
  },
  {
    group: 'Operations',
    items: [
      { href: '/orders', label: 'Orders', icon: ClipboardList },
      { href: '/tables', label: 'Tables', icon: Armchair },
      { href: '/kitchen', label: 'Kitchen Display', icon: ChefHat },
      { href: '/billing', label: 'Billing', icon: Receipt },
    ],
  },
  {
    group: 'Menu',
    items: [
      { href: '/menu', label: 'Menu Items', icon: UtensilsCrossed },
      { href: '/categories', label: 'Categories', icon: FolderOpen },
    ],
  },
  {
    group: 'People',
    items: [
      { href: '/customers', label: 'Customers', icon: Users },
      { href: '/users', label: 'User Management', icon: UserCog },
    ],
  },
  {
    group: 'Stock',
    items: [
      { href: '/inventory', label: 'Inventory', icon: Package },
    ],
  },
  {
    group: 'Analytics',
    items: [
      { href: '/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    group: 'System',
    items: [
      { href: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function Sidebar({ user, collapsed, onToggle }) {
  const router = useRouter();

  const isActive = (href) =>
    router.pathname === href ||
    (href !== '/dashboard' && router.pathname.startsWith(href));

  return (
    <aside
      className={`fixed left-0 top-0 h-full flex flex-col z-40 transition-all duration-300 ease-in-out
        ${collapsed ? 'w-[72px]' : 'w-64'}
      `}
      style={{ background: 'linear-gradient(180deg, #0f1623 0%, #111827 100%)' }}
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-orange-500 via-orange-400 to-transparent" />

      {/* Header */}
      <div
        className={`relative flex items-center border-b border-white/[0.06] min-h-[68px] flex-shrink-0 transition-all duration-300
          ${collapsed ? 'justify-center px-0' : 'justify-between px-4'}
        `}
      >
        {!collapsed && (
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center flex-shrink-0 shadow-lg">
              <UtensilsCrossed size={17} className="text-white" strokeWidth={2.2} />
            </div>
            <div className="overflow-hidden">
              <p className="font-semibold text-[15px] text-white tracking-tight leading-tight">RestoPOS</p>
              <p className="text-[11px] text-white/30 tracking-wide">Management System</p>
            </div>
          </div>
        )}

        {collapsed && (
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg">
            <UtensilsCrossed size={17} className="text-white" strokeWidth={2.2} />
          </div>
        )}

        <button
          onClick={onToggle}
          className={`w-7 h-7 rounded-lg border border-white/[0.08] bg-white/[0.04] text-white/40 flex items-center justify-center
            hover:bg-white/[0.08] hover:text-white/70 transition-all duration-150 flex-shrink-0
            ${collapsed ? 'absolute right-2' : ''}
          `}
        >
          {collapsed
            ? <ChevronRight size={13} strokeWidth={2.5} />
            : <ChevronLeft size={13} strokeWidth={2.5} />
          }
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3">
        {menuGroups.map((group, groupIndex) => (
          <div key={group.group} className="mb-1">
            {!collapsed && (
              <p className="px-4 text white pt-4 pb-1.5 text-[10px] font-semibold text-white/25 uppercase tracking-[0.08em]">
                {group.group}
              </p>
            )}
            {collapsed && groupIndex !== 0 && (
              <div className="mx-3 my-2 h-px bg-white/[0.05]" />
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : ''}
                  className={`relative flex items-center gap-3 text-white mx-2 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 group
                    ${collapsed ? 'justify-center' : ''}
                    ${active
                      ? 'bg-orange-500/[0.12] text-orange-400'
                      : 'text-white/50 hover:bg-white/[0.05] hover:text-white/80'
                    }
                  `}
                >
                  {/* Active indicator bar */}
                  {active && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-orange-400" />
                  )}

                  <Icon
                    size={17}
                    strokeWidth={active ? 2.2 : 1.8}
                    className={`flex-shrink-0 transition-colors duration-150
                      ${active ? 'text-orange-400' : 'text-white/40 group-hover:text-white/70'}
                    `}
                  />

                  {!collapsed && (
                    <span className={`font-medium tracking-[-0.01em] ${active ? 'text-orange-400' : ''}`}>
                      {item.label}
                    </span>
                  )}

                  {/* Tooltip for collapsed state */}
                  {collapsed && (
                    <span className="absolute left-full ml-3 px-2.5 py-1.5 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap
                      opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50
                      border border-white/[0.08] shadow-xl">
                      {item.label}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div className="flex-shrink-0 border-t border-white/[0.06] p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 px-1 py-1.5 rounded-xl hover:bg-white/[0.04] transition-colors duration-150 group cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center font-semibold text-sm text-white flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-white/80 truncate leading-tight">{user?.name || 'User'}</p>
              <p className="text-[11px] text-white/30 capitalize truncate">{user?.role?.replace('_', ' ') || 'Staff'}</p>
            </div>
            <LogOut size={14} className="text-white/20 group-hover:text-white/50 flex-shrink-0 transition-colors duration-150" />
          </div>
        ) : (
          <div className="flex justify-center group relative cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center font-semibold text-sm text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <span className="absolute left-full ml-3 px-2.5 py-1.5 bg-gray-800 text-white text-xs rounded-lg whitespace-nowrap
              opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 z-50
              border border-white/[0.08] shadow-xl">
              {user?.name || 'User'}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}