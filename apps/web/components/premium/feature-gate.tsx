'use client';

import { GlassCard } from '@/components/ui/glass-card';
import { Crown, Lock, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/stores/auth';
import { useUsage } from '@/hooks/useUsage';

interface FeatureGateProps {
  feature: string;
  description: string;
  children?: React.ReactNode;
  requiredTier?: 'PREMIUM' | 'PRO';
}

export function FeatureGate({ feature, description, children, requiredTier = 'PREMIUM' }: FeatureGateProps) {
  const { user, isLoading: isAuthLoading } = useAuthStore();
  const { usage, isLoading: isUsageLoading } = useUsage();

  const isLoading = isAuthLoading || isUsageLoading;

  // Use effectiveTier from usage API to respect trial status
  const effectiveTier = usage?.effectiveTier || user?.subscriptionTier;
  const isPremium = effectiveTier === 'PREMIUM' || effectiveTier === 'PRO';
  const isPro = effectiveTier === 'PRO';
  const hasAccess = requiredTier === 'PRO' ? isPro : isPremium;

  if (isLoading) {
    return (
      <GlassCard className="p-8 text-center" hover={false}>
        <Loader2 className="w-8 h-8 mx-auto animate-spin text-neutral-400" />
      </GlassCard>
    );
  }

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <GlassCard className="p-8 text-center" hover={false}>
      <div className="max-w-md mx-auto">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-hero-vibrant flex items-center justify-center shadow-balance">
          <Lock className="w-8 h-8 text-white" />
        </div>

        <h3 className="text-xl font-semibold mb-2 text-neutral-900 dark:text-neutral-100">
          {feature}
        </h3>

        <p className="text-neutral-600 dark:text-neutral-400 mb-6">
          {description}
        </p>

        <Link
          href="/settings/upgrade"
          className="inline-flex items-center gap-2 bg-gradient-hero-vibrant text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity shadow-balance"
        >
          <Crown className="w-4 h-4" />
          Upgrade to Premium
        </Link>

        <p className="mt-4 text-sm text-neutral-500">
          Starting at $4.99/month
        </p>
      </div>
    </GlassCard>
  );
}
