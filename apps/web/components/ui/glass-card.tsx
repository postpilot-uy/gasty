'use client';

import { cn } from '@/lib/utils';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { forwardRef } from 'react';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'elevated' | 'subtle';
  hover?: boolean;
  children: React.ReactNode;
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = 'default', hover = true, children, ...props }, ref) => {
    const variants = {
      default: 'glass-card',
      elevated: 'glass-card shadow-glass-lg',
      subtle: 'bg-white/50 dark:bg-neutral-900/50 backdrop-blur-md rounded-2xl border border-neutral-200/50 dark:border-neutral-800/50',
    };

    return (
      <motion.div
        ref={ref}
        className={cn(
          variants[variant],
          hover && 'hover:shadow-glass-lg hover:scale-[1.01] cursor-pointer',
          'transition-all duration-300',
          className
        )}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassCard.displayName = 'GlassCard';
