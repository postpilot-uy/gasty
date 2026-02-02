'use client';

import { useEffect } from 'react';
import { Crown, X, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

interface LimitReachedModalProps {
  isOpen: boolean;
  onClose: () => void;
  resourceName: string;
  used: number;
  limit: number;
}

export function LimitReachedModal({
  isOpen,
  onClose,
  resourceName,
  used,
  limit,
}: LimitReachedModalProps) {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6 animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5 text-neutral-500" />
        </button>

        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
          </div>

          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
            Limit Reached
          </h2>

          <p className="text-neutral-600 dark:text-neutral-400 mb-2">
            You've reached your monthly limit for {resourceName.toLowerCase()}.
          </p>

          <div className="inline-block px-4 py-2 bg-neutral-100 dark:bg-neutral-800 rounded-lg mb-6">
            <span className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
              {used}
            </span>
            <span className="text-neutral-500 dark:text-neutral-400">
              {' '}
              / {limit}
            </span>
          </div>

          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
            Upgrade to Premium to unlock more {resourceName.toLowerCase()} and access
            additional features like budgets, reports, and savings goals.
          </p>

          <div className="flex flex-col gap-3">
            <Link
              href="/settings/upgrade"
              className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-hero-vibrant text-white rounded-xl font-semibold hover:opacity-90 transition-opacity shadow-lg"
            >
              <Crown className="w-5 h-5" />
              Upgrade to Premium
            </Link>

            <button
              onClick={onClose}
              className="w-full py-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded-xl font-medium hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
