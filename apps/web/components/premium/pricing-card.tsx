'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';

interface PricingCardProps {
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  isPopular?: boolean;
  savings?: number | null;
  onSelect: () => void;
}

export function PricingCard({
  name,
  price,
  interval,
  features,
  isPopular,
  savings,
  onSelect,
}: PricingCardProps) {
  return (
    <motion.div
      className={cn(
        'relative rounded-3xl p-8',
        isPopular
          ? 'bg-gradient-hero-vibrant text-white shadow-balance'
          : 'glass-card'
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
    >
      {isPopular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <span className="premium-badge flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Best Value
          </span>
        </div>
      )}

      {savings && (
        <div className="absolute top-4 right-4">
          <span className={cn(
            'text-xs font-bold px-2 py-1 rounded-full',
            isPopular ? 'bg-white/20' : 'bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-400'
          )}>
            Save {savings}%
          </span>
        </div>
      )}

      <div className="mb-6">
        <h3 className={cn(
          'text-lg font-semibold mb-2',
          isPopular ? 'text-white' : 'text-neutral-900 dark:text-neutral-100'
        )}>
          {name}
        </h3>
        <div className="flex items-baseline gap-1">
          <span className={cn(
            'text-4xl font-bold',
            isPopular ? 'text-white' : 'text-neutral-900 dark:text-neutral-100'
          )}>
            ${price}
          </span>
          <span className={cn(
            'text-sm',
            isPopular ? 'text-white/70' : 'text-neutral-500'
          )}>
            /{interval}
          </span>
        </div>
      </div>

      <ul className="space-y-3 mb-8">
        {features.map((feature, index) => (
          <li
            key={index}
            className={cn(
              'flex items-center gap-3 text-sm',
              isPopular ? 'text-white/90' : 'text-neutral-600 dark:text-neutral-400'
            )}
          >
            <Check className={cn(
              'w-4 h-4 flex-shrink-0',
              isPopular ? 'text-white' : 'text-success-500'
            )} />
            {feature}
          </li>
        ))}
      </ul>

      <button
        onClick={onSelect}
        className={cn(
          'w-full py-3 px-6 rounded-xl font-semibold transition-all',
          isPopular
            ? 'bg-white text-primary-600 hover:bg-white/90'
            : 'bg-primary-600 text-white hover:bg-primary-700'
        )}
      >
        Get Started
      </button>
    </motion.div>
  );
}
