'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Globe, Coins, Languages } from 'lucide-react';
import { useCurrencyStore } from '@/lib/stores/currency';
import { useAuthStore } from '@/lib/stores/auth';
import { CurrencySelector } from '@/components/currency/CurrencySelector';
import { cn } from '@/lib/utils';

const LOCALES = [
  { code: 'en-US', name: 'English (US)', example: '$1,234.56' },
  { code: 'en-GB', name: 'English (UK)', example: '£1,234.56' },
  { code: 'es-MX', name: 'Spanish (Mexico)', example: 'MX$1,234.56' },
  { code: 'es-AR', name: 'Spanish (Argentina)', example: 'ARS$1.234,56' },
  { code: 'es-CO', name: 'Spanish (Colombia)', example: 'COP$1.234' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', example: 'R$1.234,56' },
  { code: 'es-CL', name: 'Spanish (Chile)', example: 'CLP$1.234' },
  { code: 'es-PE', name: 'Spanish (Peru)', example: 'S/1,234.56' },
];

export default function CurrencySettingsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { preferences, loadPreferences, updatePreferences, loadCurrencies, isLoading } = useCurrencyStore();

  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [displayCurrency, setDisplayCurrency] = useState<string | null>(null);
  const [locale, setLocale] = useState('en-US');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    loadCurrencies();
    loadPreferences();
  }, [loadCurrencies, loadPreferences]);

  useEffect(() => {
    if (preferences) {
      setBaseCurrency(preferences.baseCurrency);
      setDisplayCurrency(preferences.displayCurrency);
      setLocale(preferences.locale);
    } else if (user) {
      setBaseCurrency(user.baseCurrency);
      setDisplayCurrency(user.displayCurrency);
      setLocale(user.locale);
    }
  }, [preferences, user]);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    const success = await updatePreferences({
      baseCurrency,
      displayCurrency: displayCurrency || undefined,
      locale,
    });

    setIsSaving(false);
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }
  };

  const hasChanges =
    baseCurrency !== (preferences?.baseCurrency ?? user?.baseCurrency) ||
    displayCurrency !== (preferences?.displayCurrency ?? user?.displayCurrency) ||
    locale !== (preferences?.locale ?? user?.locale);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
            Currency Settings
          </h1>
          <p className="text-neutral-500">
            Customize your currency and display preferences
          </p>
        </div>
      </div>

      {/* Base Currency */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
            <Coins className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="font-semibold text-neutral-900 dark:text-neutral-100">
              Base Currency
            </h2>
            <p className="text-sm text-neutral-500">
              The default currency for new transactions
            </p>
          </div>
        </div>

        <CurrencySelector
          value={baseCurrency}
          onChange={setBaseCurrency}
          showLabel={false}
        />
      </div>

      {/* Display Currency */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-success-100 dark:bg-success-900/30 rounded-xl">
            <Globe className="w-5 h-5 text-success-600 dark:text-success-400" />
          </div>
          <div>
            <h2 className="font-semibold text-neutral-900 dark:text-neutral-100">
              Display Currency
            </h2>
            <p className="text-sm text-neutral-500">
              Currency used in reports and summaries (leave empty to use base currency)
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <CurrencySelector
            value={displayCurrency ?? baseCurrency}
            onChange={(c) => setDisplayCurrency(c === baseCurrency ? null : c)}
            showLabel={false}
          />

          {displayCurrency && displayCurrency !== baseCurrency && (
            <button
              onClick={() => setDisplayCurrency(null)}
              className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
            >
              Reset to base currency
            </button>
          )}
        </div>
      </div>

      {/* Locale */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
            <Languages className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <h2 className="font-semibold text-neutral-900 dark:text-neutral-100">
              Number Format
            </h2>
            <p className="text-sm text-neutral-500">
              How numbers and currencies are displayed
            </p>
          </div>
        </div>

        <div className="grid gap-2">
          {LOCALES.map((loc) => (
            <button
              key={loc.code}
              onClick={() => setLocale(loc.code)}
              className={cn(
                'flex items-center justify-between p-3 rounded-xl border transition-colors',
                locale === loc.code
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
              )}
            >
              <div className="flex items-center gap-3">
                <span className="font-medium text-neutral-900 dark:text-neutral-100">
                  {loc.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-neutral-500">{loc.example}</span>
                {locale === loc.code && (
                  <Check className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
        <button
          onClick={() => router.back()}
          className="px-6 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={!hasChanges || isSaving}
          className={cn(
            'px-6 py-2.5 rounded-xl font-medium transition-all',
            saveSuccess
              ? 'bg-success-600 text-white'
              : 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900',
            (!hasChanges || isSaving) && 'opacity-50 cursor-not-allowed'
          )}
        >
          {isSaving ? 'Saving...' : saveSuccess ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
