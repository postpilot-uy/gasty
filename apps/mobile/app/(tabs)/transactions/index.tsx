import { useCallback, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { Link, router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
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
import { Plus, TrendingDown, TrendingUp } from '@tamagui/lucide-icons';
import { transactionsApi } from '../../../src/api/transactions';
import { useCurrencyStore } from '../../../src/stores/currency';
import type { Transaction } from '../../../src/api/types';

export default function TransactionsScreen() {
  const [page, setPage] = useState(0);
  const { formatAmount } = useCurrencyStore();

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['transactions', page],
    queryFn: () => transactionsApi.list({ page, size: 20 }),
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderTransaction = useCallback(
    ({ item }: { item: Transaction }) => (
      <Link href={`/(tabs)/transactions/${item.id}`} asChild>
        <Card
          elevate
          size="$4"
          bordered
          marginHorizontal="$4"
          marginVertical="$2"
          pressStyle={{ scale: 0.98, opacity: 0.9 }}
          animation="quick"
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
                  <Text fontWeight="600" color="$color">
                    {item.category?.name || 'Uncategorized'}
                  </Text>
                  <Paragraph size="$2" color="$color" opacity={0.6}>
                    {formatDate(item.date)}
                  </Paragraph>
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
          {item.description && (
            <Card.Footer padded paddingTop={0}>
              <Paragraph size="$2" color="$color" opacity={0.7} numberOfLines={1}>
                {item.description}
              </Paragraph>
            </Card.Footer>
          )}
        </Card>
      </Link>
    ),
    []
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
          Failed to load transactions
        </Text>
        <Button size="$3" onPress={() => refetch()} marginTop="$4">
          Retry
        </Button>
      </YStack>
    );
  }

  return (
    <YStack flex={1} backgroundColor="$background">
      <FlatList
        data={data?.content || []}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={() => refetch()} />
        }
        contentContainerStyle={{ paddingVertical: 8 }}
        ListEmptyComponent={
          <YStack padding="$8" alignItems="center">
            <H4 color="$color" opacity={0.6}>
              No transactions yet
            </H4>
            <Paragraph color="$color" opacity={0.5} textAlign="center" marginTop="$2">
              Tap the + button to add your first transaction
            </Paragraph>
          </YStack>
        }
        onEndReached={() => {
          if (data && !data.last) {
            setPage((p) => p + 1);
          }
        }}
        onEndReachedThreshold={0.5}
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
        onPress={() => router.push('/(tabs)/transactions/add')}
      />
    </YStack>
  );
}
