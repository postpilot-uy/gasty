import { useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  Card,
  H4,
  Paragraph,
  Spinner,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { SegmentedControl } from '../../../src/components/SegmentedControl';
import { categoriesApi } from '../../../src/api/categories';
import type { Category, TransactionType } from '../../../src/api/types';

export default function CategoriesScreen() {
  const [type, setType] = useState<TransactionType>('EXPENSE');

  const { data: categories, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['categories', type],
    queryFn: () => categoriesApi.list(type),
  });

  const renderCategory = ({ item }: { item: Category }) => (
    <Card
      elevate
      size="$4"
      bordered
      marginHorizontal="$4"
      marginVertical="$2"
    >
      <Card.Header padded>
        <XStack space="$3" alignItems="center">
          <YStack
            backgroundColor={item.color ? `${item.color}20` : '$gray4'}
            padding="$3"
            borderRadius="$4"
            width={48}
            height={48}
            alignItems="center"
            justifyContent="center"
          >
            <Text fontSize="$6">{item.icon || '📁'}</Text>
          </YStack>
          <YStack flex={1}>
            <Text fontWeight="600" color="$color" fontSize="$5">
              {item.name}
            </Text>
            <XStack space="$2" alignItems="center">
              {item.isDefault && (
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  System default
                </Text>
              )}
              {!item.isDefault && (
                <Text fontSize="$2" color="$blue10">
                  Custom
                </Text>
              )}
            </XStack>
          </YStack>
          {item.color && (
            <YStack
              width={24}
              height={24}
              borderRadius={10}
              backgroundColor={item.color}
            />
          )}
        </XStack>
      </Card.Header>
    </Card>
  );

  if (isLoading) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <Spinner size="large" />
      </YStack>
    );
  }

  return (
    <YStack flex={1} backgroundColor="$background">
      <YStack padding="$4">
        <SegmentedControl
          segments={[
            { key: 'EXPENSE', label: 'Expenses' },
            { key: 'INCOME', label: 'Income' },
          ]}
          selectedSegment={type}
          onSelectSegment={(key) => setType(key as TransactionType)}
        />
      </YStack>

      <FlatList
        data={categories || []}
        keyExtractor={(item) => item.id}
        renderItem={renderCategory}
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={() => refetch()} />
        }
        contentContainerStyle={{ paddingBottom: 16 }}
        ListEmptyComponent={
          <YStack padding="$8" alignItems="center">
            <H4 color="$color" opacity={0.6}>
              No categories
            </H4>
            <Paragraph color="$color" opacity={0.5} textAlign="center" marginTop="$2">
              Categories will appear here
            </Paragraph>
          </YStack>
        }
      />
    </YStack>
  );
}
