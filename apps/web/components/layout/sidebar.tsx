'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Receipt,
  FolderOpen,
  Target,
  PiggyBank,
  BarChart3,
  Settings,
  Crown,
  Repeat,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Transactions', href: '/transactions', icon: Receipt },
  { name: 'Recurring', href: '/recurring', icon: Repeat },
  { name: 'Categories', href: '/categories', icon: FolderOpen },
  { name: 'Budgets', href: '/budgets', icon: Target, premium: true },
  { name: 'Savings Goals', href: '/savings', icon: PiggyBank, premium: true },
  { name: 'Reports', href: '/reports', icon: BarChart3, premium: true },
];

const bottomNavigation = [
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-neutral-200 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-xl z-40">
      <div className="flex flex-col h-full p-4">
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 mb-6">
          <div className="w-10 h-10 rounded-xl bg-neutral-900 dark:bg-white flex items-center justify-center">
            <span className="text-white dark:text-neutral-900 font-bold text-xl">G</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-neutral-900 dark:text-neutral-100">Gasty</h1>
            <p className="text-xs text-neutral-500">Finance Manager</p>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn('sidebar-link group', isActive && 'active')}
              >
                <item.icon className="w-5 h-5" />
                <span className="flex-1">{item.name}</span>
                {item.premium && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-500 dark:text-neutral-400">
                    PRO
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 space-y-1">
          {bottomNavigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn('sidebar-link', isActive && 'active')}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}

          {/* Upgrade CTA */}
          <div className="mt-4 p-4 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                <Crown className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">Upgrade to Pro</h3>
                <p className="text-xs text-neutral-500">Unlock all features</p>
              </div>
            </div>
            <button className="w-full py-2 px-4 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium text-sm rounded-xl hover:opacity-90 transition-opacity">
              View Plans
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
