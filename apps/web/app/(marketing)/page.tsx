'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Wallet,
  PieChart,
  Bell,
  Shield,
  Smartphone,
  Globe,
  Check,
  ArrowRight,
  Repeat,
  TrendingUp,
  Target,
  Sparkles,
} from 'lucide-react';

const features = [
  {
    icon: Wallet,
    title: 'Expense Tracking',
    description: 'Easily log and categorize all your transactions with smart suggestions.',
  },
  {
    icon: PieChart,
    title: 'Visual Reports',
    description: 'Understand your spending patterns with beautiful, interactive charts.',
  },
  {
    icon: Target,
    title: 'Savings Goals',
    description: 'Set and track progress towards your financial goals.',
  },
  {
    icon: Repeat,
    title: 'Recurring Transactions',
    description: 'Automate tracking of subscriptions, bills, and regular income.',
  },
  {
    icon: Globe,
    title: 'Multi-Currency',
    description: 'Track expenses in any currency with automatic conversion.',
  },
  {
    icon: Smartphone,
    title: 'Mobile & Web',
    description: 'Access from any device, with real-time sync across platforms.',
  },
];

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for getting started',
    features: [
      '50 transactions/month',
      'Basic categories',
      '1 savings goal',
      'Monthly summary',
    ],
    cta: 'Get Started',
    popular: false,
  },
  {
    name: 'Basic',
    price: '$1.99',
    period: '/month',
    description: 'For serious budgeters',
    features: [
      'Unlimited transactions',
      'Custom categories',
      'Unlimited goals',
      'Budgets & alerts',
      'Detailed reports',
      'Recurring transactions',
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Pro',
    price: '$4.99',
    period: '/month',
    description: 'Maximum financial control',
    features: [
      'Everything in Basic',
      'Bank sync (coming soon)',
      'AI-powered insights',
      'Priority support',
      'Export data',
      'Family sharing',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-neutral-50/80 dark:bg-neutral-950/80 backdrop-blur-glass border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-hero-vibrant flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-neutral-900 dark:text-white">Gasty</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium rounded-xl hover:opacity-90 transition-opacity"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-mesh">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-500/5 to-transparent dark:from-primary-500/10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              Smart finance management for everyone
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-neutral-900 dark:text-white mb-6 leading-tight">
              Take Control of Your{' '}
              <span className="text-gradient">Finances</span>
            </h1>
            <p className="text-xl text-neutral-600 dark:text-neutral-400 mb-8 max-w-2xl mx-auto">
              Track expenses, set budgets, and achieve your savings goals. The simple yet powerful
              app for managing your money smarter.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-hero-vibrant text-white font-semibold rounded-xl hover:opacity-90 transition-opacity shadow-glass"
              >
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 glass-card text-neutral-900 dark:text-white font-semibold"
              >
                Sign In
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
          >
            {[
              { label: 'Active Users', value: '10K+' },
              { label: 'Transactions Tracked', value: '1M+' },
              { label: 'Money Saved', value: '$5M+' },
              { label: 'App Rating', value: '4.9★' },
            ].map((stat, i) => (
              <div
                key={i}
                className="glass-card p-4 text-center"
              >
                <div className="text-2xl font-bold text-neutral-900 dark:text-white">
                  {stat.value}
                </div>
                <div className="text-sm text-neutral-500 dark:text-neutral-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white dark:bg-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-white mb-4">
              Everything you need to manage money
            </h2>
            <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
              Powerful features designed to help you understand and improve your financial health.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass-card p-6"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-hero-vibrant flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-24 bg-neutral-50 dark:bg-neutral-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-white mb-6">
                Your data is safe with us
              </h2>
              <p className="text-lg text-neutral-600 dark:text-neutral-400 mb-8">
                We use industry-standard encryption and security practices to keep your financial
                data protected. Your privacy is our priority.
              </p>
              <ul className="space-y-4">
                {[
                  'End-to-end encryption',
                  'No third-party data sharing',
                  'Regular security audits',
                  'GDPR compliant',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center">
                      <Check className="w-4 h-4 text-success-600 dark:text-success-400" />
                    </div>
                    <span className="text-neutral-700 dark:text-neutral-300">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="glass-card p-8 flex items-center justify-center">
                <Shield className="w-32 h-32 text-primary-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 bg-white dark:bg-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 dark:text-white mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-lg text-neutral-600 dark:text-neutral-400">
              Start free, upgrade when you need more. No hidden fees.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.1 }}
                viewport={{ once: true }}
                className={`relative rounded-2xl p-8 ${
                  plan.popular
                    ? 'bg-gradient-hero-vibrant text-white shadow-glass-lg scale-105'
                    : 'glass-card'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-warning-500 text-neutral-900 text-sm font-semibold rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className={`text-xl font-semibold mb-2 ${
                  plan.popular ? 'text-white' : 'text-neutral-900 dark:text-white'
                }`}>
                  {plan.name}
                </h3>
                <p className={`text-sm mb-4 ${
                  plan.popular ? 'text-white/80' : 'text-neutral-500 dark:text-neutral-400'
                }`}>
                  {plan.description}
                </p>
                <div className="mb-6">
                  <span className={`text-4xl font-bold ${
                    plan.popular ? 'text-white' : 'text-neutral-900 dark:text-white'
                  }`}>
                    {plan.price}
                  </span>
                  <span className={plan.popular ? 'text-white/80' : 'text-neutral-500'}>
                    {plan.period}
                  </span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-center gap-2">
                      <Check className={`w-5 h-5 ${
                        plan.popular ? 'text-white' : 'text-success-500'
                      }`} />
                      <span className={plan.popular ? 'text-white/90' : 'text-neutral-600 dark:text-neutral-400'}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={`block w-full text-center py-3 rounded-xl font-medium transition-all ${
                    plan.popular
                      ? 'bg-white text-primary-600 hover:bg-neutral-100'
                      : 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 hover:opacity-90'
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-hero-vibrant">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to take control of your finances?
          </h2>
          <p className="text-xl text-white/80 mb-8">
            Join thousands of users who are managing their money smarter with Gasty.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary-600 font-semibold rounded-xl hover:bg-neutral-100 transition-colors shadow-glass-lg"
          >
            Start Your Free Trial
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-neutral-900 dark:bg-neutral-950 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-hero-vibrant flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">Gasty</span>
              </div>
              <p className="text-neutral-400 text-sm">
                Smart finance management for everyone. Track, budget, and save with ease.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-neutral-400 text-sm">
                <li><Link href="/register" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Mobile App</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-neutral-400 text-sm">
                <li><Link href="/register" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Careers</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-neutral-400 text-sm">
                <li><Link href="/register" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/register" className="hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-neutral-800 text-center text-neutral-500 text-sm">
            <p>&copy; {new Date().getFullYear()} Gasty. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
