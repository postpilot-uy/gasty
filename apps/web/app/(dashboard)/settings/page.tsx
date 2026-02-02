'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/stores/auth';
import {
  User,
  Mail,
  Crown,
  LogOut,
  ChevronRight,
  Shield,
  Bell,
  Palette,
  Coins,
} from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const tierLabel = {
    FREE: 'Free',
    PREMIUM: 'Premium',
    PRO: 'Pro',
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
          Settings
        </h1>
        <p className="text-neutral-500">
          Manage your account and preferences
        </p>
      </div>

      {/* Profile Section */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="p-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-neutral-900 dark:bg-white flex items-center justify-center">
            <User className="w-8 h-8 text-white dark:text-neutral-900" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              {user?.name || 'User'}
            </h2>
            <p className="text-neutral-500 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              {user?.email}
            </p>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
            user?.subscriptionTier === 'FREE'
              ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
              : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
          }`}>
            {tierLabel[user?.subscriptionTier ?? 'FREE']}
          </div>
        </div>
      </div>

      {/* Upgrade Banner (for free users) */}
      {user?.subscriptionTier === 'FREE' && (
        <Link
          href="/settings/upgrade"
          className="block bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-2xl p-6 hover:opacity-95 transition-opacity"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-500 rounded-xl">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">Upgrade to Premium</h3>
              <p className="text-sm opacity-80">
                Unlock budgets, unlimited goals, and advanced reports
              </p>
            </div>
            <ChevronRight className="w-5 h-5" />
          </div>
        </Link>
      )}

      {/* Settings Sections */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-100 dark:divide-neutral-800">
        <SettingsItem
          icon={User}
          title="Edit Profile"
          description="Update your name and photo"
          href="#"
        />
        <SettingsItem
          icon={Shield}
          title="Security"
          description="Password and authentication"
          href="#"
        />
        <SettingsItem
          icon={Bell}
          title="Notifications"
          description="Email and push notifications"
          href="#"
        />
        <SettingsItem
          icon={Coins}
          title="Currency"
          description="Base currency and display preferences"
          href="/settings/currency"
        />
        <SettingsItem
          icon={Palette}
          title="Appearance"
          description="Theme and display settings"
          href="#"
        />
        {user?.subscriptionTier !== 'FREE' && (
          <SettingsItem
            icon={Crown}
            title="Subscription"
            description="Manage your subscription"
            href="/settings/upgrade"
          />
        )}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 p-4 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20 transition-colors"
      >
        <LogOut className="w-5 h-5" />
        <span className="font-medium">Log out</span>
      </button>

      {/* App Info */}
      <p className="text-center text-sm text-neutral-400">
        Gasty v1.0.0
      </p>
    </div>
  );
}

function SettingsItem({
  icon: Icon,
  title,
  description,
  href,
}: {
  icon: typeof User;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 p-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
    >
      <div className="p-2 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
        <Icon className="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
      </div>
      <div className="flex-1">
        <p className="font-medium text-neutral-900 dark:text-neutral-100">
          {title}
        </p>
        <p className="text-sm text-neutral-500">{description}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-neutral-400" />
    </Link>
  );
}
