'use client';

import { motion } from 'framer-motion';
import { PricingCard } from '@/components/premium/pricing-card';
import {
  Target,
  PiggyBank,
  FolderPlus,
  BarChart3,
  Download,
  Smartphone,
  Check,
  Crown,
} from 'lucide-react';

const features = [
  {
    icon: Target,
    name: 'Budget Planning',
    description: 'Set monthly budgets per category and get alerts when approaching limits',
  },
  {
    icon: PiggyBank,
    name: 'Unlimited Savings Goals',
    description: 'Create multiple savings goals with progress tracking and milestones',
  },
  {
    icon: FolderPlus,
    name: 'Unlimited Categories',
    description: 'Organize your expenses with as many custom categories as you need',
  },
  {
    icon: BarChart3,
    name: 'Advanced Reports',
    description: 'Detailed analytics, spending trends, and year-over-year comparisons',
  },
  {
    icon: Download,
    name: 'Data Export',
    description: 'Export your financial data to CSV, PDF, or Excel anytime',
  },
  {
    icon: Smartphone,
    name: 'Multi-Device Sync',
    description: 'Access your data seamlessly across all your devices',
  },
];

const freeFeatures = [
  'Track unlimited transactions',
  '1 savings goal',
  '3 custom categories',
  'Basic monthly summary',
  'Single device',
];

const premiumFeatures = [
  'Everything in Free',
  'Unlimited savings goals',
  'Unlimited categories',
  'Budget planning & alerts',
  'Advanced reports & trends',
  'Data export (CSV, PDF)',
  'Multi-device sync',
  'Priority support',
];

export default function UpgradePage() {
  const handleSelectPlan = (plan: string) => {
    // TODO: Integrate with payment provider (Stripe, RevenueCat)
    console.log('Selected plan:', plan);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      {/* Header */}
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-hero-vibrant text-white text-sm font-medium mb-4 shadow-balance">
          <Crown className="w-4 h-4" />
          Upgrade to Premium
        </div>
        <h1 className="text-4xl font-bold text-neutral-900 dark:text-neutral-100 mb-4">
          Unlock Your Financial Potential
        </h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
          Get unlimited access to budgets, savings goals, advanced reports, and more.
          Take control of your finances like never before.
        </p>
      </motion.div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Free Plan */}
        <motion.div
          className="glass-card p-8 rounded-3xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="text-lg font-semibold mb-2 text-neutral-900 dark:text-neutral-100">
            Free
          </h3>
          <div className="flex items-baseline gap-1 mb-6">
            <span className="text-4xl font-bold text-neutral-900 dark:text-neutral-100">
              $0
            </span>
            <span className="text-sm text-neutral-500">/forever</span>
          </div>

          <ul className="space-y-3 mb-8">
            {freeFeatures.map((feature, index) => (
              <li
                key={index}
                className="flex items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400"
              >
                <Check className="w-4 h-4 flex-shrink-0 text-neutral-400" />
                {feature}
              </li>
            ))}
          </ul>

          <button
            disabled
            className="w-full py-3 px-6 rounded-xl font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-500 cursor-not-allowed"
          >
            Current Plan
          </button>
        </motion.div>

        {/* Monthly */}
        <PricingCard
          name="Premium Monthly"
          price={4.99}
          interval="month"
          features={premiumFeatures}
          onSelect={() => handleSelectPlan('monthly')}
        />

        {/* Yearly */}
        <PricingCard
          name="Premium Yearly"
          price={39.99}
          interval="year"
          features={premiumFeatures}
          isPopular
          savings={33}
          onSelect={() => handleSelectPlan('yearly')}
        />
      </div>

      {/* Features Grid */}
      <div>
        <h2 className="text-2xl font-bold text-center mb-8 text-neutral-900 dark:text-neutral-100">
          Everything You Get with Premium
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.name}
              className="glass-card p-6 rounded-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="font-semibold mb-2 text-neutral-900 dark:text-neutral-100">
                {feature.name}
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* FAQ / Trust Section */}
      <div className="text-center glass-card p-8 rounded-3xl">
        <h3 className="font-semibold mb-2 text-neutral-900 dark:text-neutral-100">
          100% Satisfaction Guarantee
        </h3>
        <p className="text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto">
          Try Premium risk-free. If you're not completely satisfied within the first 7 days,
          we'll give you a full refund, no questions asked.
        </p>
      </div>
    </div>
  );
}
