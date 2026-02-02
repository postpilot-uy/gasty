import { Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Card,
  H2,
  Paragraph,
  Separator,
  Spinner,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { Calendar, Trash2, Edit3, Tag } from '@tamagui/lucide-icons';
import { transactionsApi } from '../../../src/api/transactions';
import { useCurrencyStore } from '../../../src/stores/currency';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { formatAmount } = useCurrencyStore();

  const { data: transaction, isLoading, isError } = useQuery({
    queryKey: ['transaction', id],
    queryFn: () => transactionsApi.get(id!),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => transactionsApi.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      router.back();
    },
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(),
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <Spinner size="large" />
      </YStack>
    );
  }

  if (isError || !transaction) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" padding="$4" backgroundColor="$background">
        <Text color="$red10" textAlign="center">
          Failed to load transaction
        </Text>
        <Button size="$3" onPress={() => router.back()} marginTop="$4">
          Go Back
        </Button>
      </YStack>
    );
  }

  const isIncome = transaction.type === 'INCOME';

  return (
    <YStack flex={1} backgroundColor="$background" padding="$4">
      <Card elevate bordered padding="$4">
        <YStack space="$4">
          <YStack alignItems="center" space="$2">
            <Text
              fontSize="$10"
              fontWeight="800"
              color={isIncome ? '$green10' : '$red10'}
            >
              {isIncome ? '+' : '-'}{formatAmount(transaction.amount, transaction.currency)}
            </Text>
            <Text
              fontSize="$3"
              color="$color"
              opacity={0.6}
              textTransform="uppercase"
              letterSpacing={1}
            >
              {transaction.type}
            </Text>
          </YStack>

          <Separator />

          <YStack space="$3">
            <XStack space="$3" alignItems="center">
              <Tag size={20} color="$color" opacity={0.6} />
              <YStack>
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  Category
                </Text>
                <Text fontSize="$4" fontWeight="600" color="$color">
                  {transaction.category?.name || 'Uncategorized'}
                </Text>
              </YStack>
            </XStack>

            <XStack space="$3" alignItems="center">
              <Calendar size={20} color="$color" opacity={0.6} />
              <YStack>
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  Date
                </Text>
                <Text fontSize="$4" fontWeight="600" color="$color">
                  {formatDate(transaction.date)}
                </Text>
              </YStack>
            </XStack>

            {transaction.description && (
              <YStack space="$1">
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  Description
                </Text>
                <Paragraph color="$color">
                  {transaction.description}
                </Paragraph>
              </YStack>
            )}
          </YStack>
        </YStack>
      </Card>

      <XStack space="$3" marginTop="$4">
        <Button
          flex={1}
          size="$4"
          icon={<Edit3 size={18} />}
          onPress={() => router.push({
            pathname: '/(tabs)/transactions/add',
            params: { editId: id },
          })}
        >
          Edit
        </Button>
        <Button
          flex={1}
          size="$4"
          theme="red"
          icon={<Trash2 size={18} />}
          onPress={handleDelete}
          disabled={deleteMutation.isPending}
        >
          {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
        </Button>
      </XStack>
    </YStack>
  );
}
