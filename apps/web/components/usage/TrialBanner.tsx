'use client';

import { useTrial } from '@/hooks/useTrial';
import { useAuthStore } from '@/lib/stores/auth';
import { Clock, Crown, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export function TrialBanner() {
  const { trialStatus, isLoading, startTrial } = useTrial();
  const { user } = useAuthStore();
  const [dismissed, setDismissed] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  // Don't show if user has a paid subscription
  if (user?.subscriptionTier === 'PREMIUM' || user?.subscriptionTier === 'PRO') {
    return null;
  }

  if (isLoading || dismissed) {
    return null;
  }

  // Show trial is active banner
  if (trialStatus?.active) {
    return (
      <div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white px-4 py-3 rounded-xl shadow-lg mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">Premium Trial Active</p>
              <p className="text-sm text-white/80">
                {trialStatus.daysRemaining} days remaining • Enjoying all Premium features
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/settings/upgrade"
              className="px-4 py-2 bg-white text-purple-600 rounded-lg text-sm font-medium hover:bg-white/90 transition-colors"
            >
              Subscribe Now
            </Link>
            <button
              onClick={() => setDismissed(true)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show start trial banner for eligible users
  if (trialStatus?.available) {
    const handleStartTrial = async () => {
      setIsStarting(true);
      await startTrial();
      setIsStarting(false);
    };

    return (
      <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-3 rounded-xl shadow-lg mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold">Try Premium Free for 14 Days</p>
              <p className="text-sm text-white/80">
                Unlock budgets, reports, savings goals, and more
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleStartTrial}
              disabled={isStarting}
              className="px-4 py-2 bg-white text-orange-600 rounded-lg text-sm font-medium hover:bg-white/90 transition-colors disabled:opacity-50"
            >
              {isStarting ? 'Starting...' : 'Start Free Trial'}
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show trial expired message
  if (trialStatus?.expired) {
    return (
      <div className="bg-neutral-100 dark:bg-neutral-800 px-4 py-3 rounded-xl mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-neutral-200 dark:bg-neutral-700 rounded-lg">
              <Clock className="w-5 h-5 text-neutral-500" />
            </div>
            <div>
              <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                Your trial has ended
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Subscribe to continue using Premium features
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/settings/upgrade"
              className="px-4 py-2 bg-gradient-hero-vibrant text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Upgrade Now
            </Link>
            <button
              onClick={() => setDismissed(true)}
              className="p-2 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4 text-neutral-500" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
