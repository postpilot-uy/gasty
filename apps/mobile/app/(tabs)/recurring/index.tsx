import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, Alert } from 'react-native';
import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Card,
  H4,
  Paragraph,
  Spinner,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { Plus, TrendingDown, TrendingUp, Repeat, Clock } from '@tamagui/lucide-icons';
import { recurringApi } from '../../../src/api/recurring';
import { useCurrencyStore } from '../../../src/stores/currency';
import type { RecurringTransaction, RecurringFrequency } from '../../../src/api/types';

const FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  DAILY: 'Daily',
  WEEKLY: 'Weekly',
  BIWEEKLY: 'Bi-weekly',
  MONTHLY: 'Monthly',
  YEARLY: 'Yearly',
};

function formatNextOccurrence(dateStr: string): string {
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  if (date <= today) return 'Today';
  if (date <= tomorrow) return 'Tomorrow';
  if (date < nextWeek) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function RecurringScreen() {
  const queryClient = useQueryClient();
  const { formatAmount } = useCurrencyStore();
  const [showInactive, setShowInactive] = useState(false);

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['recurring', showInactive ? undefined : true],
    queryFn: () => recurringApi.list({ active: showInactive ? undefined : true }),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      recurringApi.toggle(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
    },
  });

  const renderRecurring = useCallback(
    ({ item }: { item: RecurringTransaction }) => (
      <Pressable onPress={() => router.push(`/recurring/${item.id}` as any)}>
        <Card
          elevate
          size="$4"
          bordered
          marginHorizontal="$4"
          marginVertical="$2"
          pressStyle={{ scale: 0.98, opacity: 0.9 }}
          animation="quick"
          opacity={item.active ? 1 : 0.5}
        >
          <Card.Header padded>
            <XStack justifyContent="space-between" alignItems="center">
              <XStack space="$3" alignItems="center">
                <YStack
                  backgroundColor={item.type === 'INCOME' ? '$green4' : '$red4'}
                  padding="$2"
                  borderRadius="$4"
                >
                  {item.type === 'INCOME' ? (
                    <TrendingUp size={20} color="$green10" />
                  ) : (
                    <TrendingDown size={20} color="$red10" />
                  )}
                </YStack>
                <YStack>
                  <XStack alignItems="center" space="$2">
                    <Text fontWeight="600" color="$color">
                      {item.description || 'No description'}
                    </Text>
                    {!item.active && (
                      <Text fontSize="$1" color="$gray10" backgroundColor="$gray4" paddingHorizontal="$2" borderRadius="$2">
                        Paused
                      </Text>
                    )}
                  </XStack>
                  <XStack alignItems="center" space="$2">
                    <Text fontSize="$2" color="$color" opacity={0.6}>
                      {FREQUENCY_LABELS[item.frequency]}
                    </Text>
                    <Text fontSize="$2" color="$color" opacity={0.4}>·</Text>
                    <XStack alignItems="center" space="$1">
                      <Clock size={12} color="$color" opacity={0.6} />
                      <Text fontSize="$2" color="$color" opacity={0.6}>
                        {formatNextOccurrence(item.nextOccurrence)}
                      </Text>
                    </XStack>
                  </XStack>
                </YStack>
              </XStack>
              <Text
                fontWeight="700"
                fontSize="$5"
                color={item.type === 'INCOME' ? '$green10' : '$red10'}
              >
                {item.type === 'INCOME' ? '+' : '-'}
                {formatAmount(item.amount, item.currency)}
              </Text>
            </XStack>
          </Card.Header>
          {item.category && (
            <Card.Footer padded paddingTop={0}>
              <Paragraph size="$2" color="$color" opacity={0.7}>
                {item.category.name}
              </Paragraph>
            </Card.Footer>
          )}
        </Card>
      </Pressable>
    ),
    [formatAmount]
  );

  if (isLoading) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <Spinner size="large" />
      </YStack>
    );
  }

  if (isError) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" padding="$4" backgroundColor="$background">
        <Text color="$red10" textAlign="center">
          Failed to load recurring transactions
        </Text>
        <Button size="$3" onPress={() => refetch()} marginTop="$4">
          Retry
        </Button>
      </YStack>
    );
  }

  return (
    <YStack flex={1} backgroundColor="$background">
      {/* Filter Toggle */}
      <XStack padding="$4" space="$2">
        <Button
          flex={1}
          size="$3"
          theme={!showInactive ? 'active' : undefined}
          onPress={() => setShowInactive(false)}
        >
          Active Only
        </Button>
        <Button
          flex={1}
          size="$3"
          theme={showInactive ? 'active' : undefined}
          onPress={() => setShowInactive(true)}
        >
          Show All
        </Button>
      </XStack>

      <FlatList
        data={data || []}
        keyExtractor={(item) => item.id}
        renderItem={renderRecurring}
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={() => refetch()} />
        }
        contentContainerStyle={{ paddingVertical: 8, paddingBottom: 100 }}
        ListEmptyComponent={
          <YStack padding="$8" alignItems="center" space="$3">
            <Repeat size={48} color="$gray8" />
            <H4 color="$color" opacity={0.6}>
              No recurring transactions
            </H4>
            <Paragraph color="$color" opacity={0.5} textAlign="center">
              Set up recurring transactions for bills, subscriptions, or regular income.
            </Paragraph>
          </YStack>
        }
      />

      <Button
        size="$6"
        circular
        icon={<Plus size={28} />}
        position="absolute"
        bottom="$4"
        right="$4"
        theme="active"
        elevation="$4"
        onPress={() => router.push('/recurring/add' as any)}
      />
    </YStack>
  );
}
