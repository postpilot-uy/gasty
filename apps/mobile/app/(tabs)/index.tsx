import { RefreshControl, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  H1,
  H4,
  Paragraph,
  Progress,
  Separator,
  Spinner,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { LinearGradient } from 'tamagui/linear-gradient';
import { ChevronRight, Plus, Crown } from '@tamagui/lucide-icons';
import { transactionsApi } from '../../src/api/transactions';
import { useAuthStore } from '../../src/stores/auth';
import { useCurrencyStore } from '../../src/stores/currency';
import { GlassCard } from '../../src/components/GlassCard';
import { StatCard } from '../../src/components/StatCard';
import type { CategorySummary } from '../../src/api/types';

const categoryColors = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6',
];

export default function DashboardScreen() {
  const { user } = useAuthStore();
  const { formatAmount } = useCurrencyStore();
  const now = new Date();

  const { data: summary, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['summary', now.getMonth() + 1, now.getFullYear()],
    queryFn: () => transactionsApi.summary({
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    }),
  });

  const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening';

  if (isLoading) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <Spinner size="large" color="$primary" />
      </YStack>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: 100 }}
      refreshControl={
        <RefreshControl refreshing={isFetching} onRefresh={() => refetch()} />
      }
    >
      {/* Mesh Background */}
      <LinearGradient
        colors={['$background', '$backgroundHover']}
        start={[0, 0]}
        end={[0, 1]}
        position="absolute"
        top={0}
        left={0}
        right={0}
        height={300}
      />

      <YStack padding="$4" space="$4">
        {/* Header */}
        <YStack space="$1" paddingTop="$6">
          <H1 color="$color" fontSize="$8">
            {greeting}, {user?.name?.split(' ')[0] || 'there'}!
          </H1>
          <Paragraph color="$color" opacity={0.6}>
            {monthName}
          </Paragraph>
        </YStack>

        {/* Balance Card */}
        <StatCard type="balance" amount={summary?.balance || 0} trend={8.2} />

        {/* Income / Expense Row */}
        <XStack space="$3">
          <YStack flex={1}>
            <StatCard type="income" amount={summary?.totalIncome || 0} trend={12.5} />
          </YStack>
          <YStack flex={1}>
            <StatCard type="expense" amount={summary?.totalExpenses || 0} trend={-3.2} />
          </YStack>
        </XStack>

        {/* Quick Actions */}
        <XStack space="$3">
          <Link href="/(tabs)/transactions/add" asChild>
            <GlassCard flex={1} hoverable padding="$3" animation="quick">
              <XStack alignItems="center" justifyContent="center" space="$2">
                <YStack
                  padding="$2"
                  backgroundColor="$primary"
                  borderRadius="$3"
                >
                  <Plus size={18} color="white" />
                </YStack>
                <Text color="$color" fontWeight="600">
                  Add Expense
                </Text>
              </XStack>
            </GlassCard>
          </Link>
        </XStack>

        {/* Category Breakdown */}
        {summary?.expensesByCategory && summary.expensesByCategory.length > 0 && (
          <GlassCard elevated padding="$4">
            <YStack space="$3">
              <XStack justifyContent="space-between" alignItems="center">
                <H4 color="$color">Spending by Category</H4>
                <Link href="/(tabs)/transactions" asChild>
                  <XStack alignItems="center" space="$1" pressStyle={{ opacity: 0.7 }}>
                    <Text color="$primary" fontSize="$2">
                      See all
                    </Text>
                    <ChevronRight size={16} color="$primary" />
                  </XStack>
                </Link>
              </XStack>

              {/* Visual Bar */}
              <XStack height={12} borderRadius="$4" overflow="hidden" backgroundColor="$backgroundHover">
                {summary.expensesByCategory.slice(0, 6).map((cat: CategorySummary, index: number) => (
                  <YStack
                    key={cat.categoryId || `cat-${index}`}
                    flex={cat.percentage}
                    backgroundColor={categoryColors[index % categoryColors.length]}
                  />
                ))}
              </XStack>

              <Separator backgroundColor="$borderColor" />

              <YStack space="$3">
                {summary.expensesByCategory.slice(0, 5).map((cat: CategorySummary, index: number) => (
                  <XStack key={cat.categoryId || `uncategorized-${index}`} justifyContent="space-between" alignItems="center">
                    <XStack alignItems="center" space="$2">
                      <YStack
                        width={10}
                        height={10}
                        borderRadius={5}
                        backgroundColor={categoryColors[index % categoryColors.length]}
                      />
                      <Text color="$color" fontWeight="500">
                        {cat.categoryName}
                      </Text>
                    </XStack>
                    <XStack alignItems="center" space="$3">
                      <Text color="$color" opacity={0.5} fontSize="$2">
                        {cat.percentage.toFixed(0)}%
                      </Text>
                      <Text color="$color" fontWeight="600">
                        {formatAmount(cat.amount)}
                      </Text>
                    </XStack>
                  </XStack>
                ))}
              </YStack>
            </YStack>
          </GlassCard>
        )}

        {/* Savings Goals Preview (Premium) */}
        <GlassCard elevated padding="$4">
          <YStack space="$3">
            <XStack justifyContent="space-between" alignItems="center">
              <H4 color="$color">Savings Goals</H4>
              <XStack
                paddingHorizontal="$2"
                paddingVertical="$1"
                borderRadius="$4"
                backgroundColor="$warning"
              >
                <XStack alignItems="center" space="$1">
                  <Crown size={12} color="$background" />
                  <Text color="$background" fontSize="$1" fontWeight="600">
                    PRO
                  </Text>
                </XStack>
              </XStack>
            </XStack>

            {/* Sample Goal */}
            <YStack
              padding="$3"
              borderRadius="$4"
              backgroundColor="$primaryHover"
              opacity={0.15}
            >
              <YStack space="$2">
                <XStack justifyContent="space-between">
                  <Text color="$color" fontWeight="500">Emergency Fund</Text>
                  <Text color="$primary" fontWeight="700">35%</Text>
                </XStack>
                <Progress value={35} max={100} backgroundColor="$backgroundHover">
                  <Progress.Indicator animation="bouncy" backgroundColor="$primary" />
                </Progress>
                <Text color="$color" opacity={0.6} fontSize="$1">
                  $3,500 of $10,000
                </Text>
              </YStack>
            </YStack>

            <Link href="/(tabs)/profile/upgrade" asChild>
              <XStack
                justifyContent="center"
                alignItems="center"
                padding="$3"
                borderRadius="$4"
                borderWidth={2}
                borderStyle="dashed"
                borderColor="$primary"
                opacity={0.8}
                pressStyle={{ opacity: 0.6 }}
                space="$2"
              >
                <Plus size={16} color="$primary" />
                <Text color="$primary" fontWeight="600">
                  Upgrade to Create Goals
                </Text>
              </XStack>
            </Link>
          </YStack>
        </GlassCard>

        {(!summary?.expensesByCategory || summary.expensesByCategory.length === 0) && (
          <GlassCard elevated padding="$6">
            <YStack alignItems="center" space="$2">
              <H4 color="$color" opacity={0.6}>
                No expenses this month
              </H4>
              <Paragraph color="$color" opacity={0.5} textAlign="center">
                Start tracking your expenses to see insights here
              </Paragraph>
            </YStack>
          </GlassCard>
        )}
      </YStack>
    </ScrollView>
  );
}
