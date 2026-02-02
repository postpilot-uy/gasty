import { ComponentType } from 'react';
import { H2, Text, XStack, YStack } from 'tamagui';
import { LinearGradient } from 'tamagui/linear-gradient';
import { TrendingDown, TrendingUp, Wallet, PiggyBank } from '@tamagui/lucide-icons';
import { useCurrencyStore } from '../stores/currency';

type StatType = 'balance' | 'income' | 'expense' | 'savings';

interface StatCardProps {
  type: StatType;
  amount: number;
  label?: string;
  trend?: number;
  currency?: string;
}

const config: Record<StatType, {
  icon: ComponentType<{ size?: number; color?: string }>;
  colors: [string, string];
  defaultLabel: string;
}> = {
  balance: {
    icon: Wallet,
    colors: ['#8b5cf6', '#06b6d4'],
    defaultLabel: 'Total Balance',
  },
  income: {
    icon: TrendingUp,
    colors: ['#22c55e', '#06b6d4'],
    defaultLabel: 'Income',
  },
  expense: {
    icon: TrendingDown,
    colors: ['#ef4444', '#f97316'],
    defaultLabel: 'Expenses',
  },
  savings: {
    icon: PiggyBank,
    colors: ['#06b6d4', '#8b5cf6'],
    defaultLabel: 'Savings',
  },
};

export function StatCard({ type, amount, label, trend, currency }: StatCardProps) {
  const { formatAmount } = useCurrencyStore();
  const { icon: Icon, colors, defaultLabel } = config[type];
  const displayLabel = label || defaultLabel;

  return (
    <LinearGradient
      colors={colors}
      start={[0, 0]}
      end={[1, 1]}
      borderRadius="$5"
      padding="$4"
      overflow="hidden"
      position="relative"
    >
      {/* Decorative circles */}
      <YStack
        position="absolute"
        top={-32}
        right={-32}
        width={80}
        height={80}
        borderRadius={40}
        backgroundColor="rgba(255,255,255,0.1)"
      />
      <YStack
        position="absolute"
        bottom={-16}
        left={-16}
        width={60}
        height={60}
        borderRadius={30}
        backgroundColor="rgba(255,255,255,0.05)"
      />

      <YStack space="$2" zIndex={1}>
        <XStack alignItems="center" space="$2">
          <YStack
            padding="$2"
            backgroundColor="rgba(255,255,255,0.2)"
            borderRadius="$3"
          >
            <Icon size={20} color="white" />
          </YStack>
          <Text
            color="rgba(255,255,255,0.8)"
            fontSize="$1"
            fontWeight="600"
            textTransform="uppercase"
            letterSpacing={1}
          >
            {displayLabel}
          </Text>
        </XStack>

        <XStack alignItems="flex-end" justifyContent="space-between">
          <H2 color="white" fontSize="$9" fontWeight="700">
            {formatAmount(amount, currency)}
          </H2>

          {trend !== undefined && (
            <XStack
              alignItems="center"
              space="$1"
              paddingHorizontal="$2"
              paddingVertical="$1"
              borderRadius="$4"
              backgroundColor={trend >= 0 ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'}
            >
              {trend >= 0 ? (
                <TrendingUp size={12} color="white" />
              ) : (
                <TrendingDown size={12} color="white" />
              )}
              <Text color="white" fontSize="$1" fontWeight="600">
                {trend >= 0 ? '+' : ''}{trend.toFixed(1)}%
              </Text>
            </XStack>
          )}
        </XStack>
      </YStack>
    </LinearGradient>
  );
}
