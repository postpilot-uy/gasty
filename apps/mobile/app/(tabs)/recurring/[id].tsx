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
import {
  Calendar,
  Trash2,
  Edit3,
  Tag,
  Repeat,
  Clock,
  Play,
  Pause,
  SkipForward,
} from '@tamagui/lucide-icons';
import { recurringApi } from '../../../src/api/recurring';
import { useCurrencyStore } from '../../../src/stores/currency';
import type { RecurringFrequency } from '../../../src/api/types';

const FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  DAILY: 'Daily',
  WEEKLY: 'Weekly',
  BIWEEKLY: 'Every 2 weeks',
  MONTHLY: 'Monthly',
  YEARLY: 'Yearly',
};

export default function RecurringDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { formatAmount } = useCurrencyStore();

  const { data: recurring, isLoading, isError } = useQuery({
    queryKey: ['recurring', id],
    queryFn: () => recurringApi.get(id!),
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: () => recurringApi.delete(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
      router.back();
    },
  });

  const skipMutation = useMutation({
    mutationFn: () => recurringApi.skip(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
      queryClient.invalidateQueries({ queryKey: ['recurring', id] });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (active: boolean) => recurringApi.toggle(id!, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
      queryClient.invalidateQueries({ queryKey: ['recurring', id] });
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
      'Delete Recurring Transaction',
      'Are you sure you want to delete this recurring transaction? This will not affect previously created transactions.',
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

  const handleSkip = () => {
    Alert.alert(
      'Skip Next Occurrence',
      `Skip the next occurrence on ${recurring ? formatDate(recurring.nextOccurrence) : ''}? The recurring transaction will advance to the following period.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          onPress: () => skipMutation.mutate(),
        },
      ]
    );
  };

  const handleToggle = () => {
    const newActive = !recurring?.active;
    Alert.alert(
      newActive ? 'Resume Recurring' : 'Pause Recurring',
      newActive
        ? 'Resume this recurring transaction? Future occurrences will be created automatically.'
        : 'Pause this recurring transaction? No new transactions will be created until you resume.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: newActive ? 'Resume' : 'Pause',
          onPress: () => toggleMutation.mutate(newActive),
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

  if (isError || !recurring) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" padding="$4" backgroundColor="$background">
        <Text color="$red10" textAlign="center">
          Failed to load recurring transaction
        </Text>
        <Button size="$3" onPress={() => router.back()} marginTop="$4">
          Go Back
        </Button>
      </YStack>
    );
  }

  const isIncome = recurring.type === 'INCOME';

  return (
    <YStack flex={1} backgroundColor="$background" padding="$4">
      <Card elevate bordered padding="$4">
        <YStack space="$4">
          {/* Amount and Status */}
          <YStack alignItems="center" space="$2">
            <XStack alignItems="center" space="$2">
              {!recurring.active && (
                <Text
                  fontSize="$2"
                  color="$gray10"
                  backgroundColor="$gray4"
                  paddingHorizontal="$2"
                  paddingVertical="$1"
                  borderRadius="$2"
                >
                  Paused
                </Text>
              )}
            </XStack>
            <Text
              fontSize="$10"
              fontWeight="800"
              color={isIncome ? '$green10' : '$red10'}
            >
              {isIncome ? '+' : '-'}{formatAmount(recurring.amount, recurring.currency)}
            </Text>
            <Text
              fontSize="$3"
              color="$color"
              opacity={0.6}
              textTransform="uppercase"
              letterSpacing={1}
            >
              {recurring.type}
            </Text>
          </YStack>

          <Separator />

          <YStack space="$3">
            {/* Frequency */}
            <XStack space="$3" alignItems="center">
              <Repeat size={20} color="$color" opacity={0.6} />
              <YStack>
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  Frequency
                </Text>
                <Text fontSize="$4" fontWeight="600" color="$color">
                  {FREQUENCY_LABELS[recurring.frequency]}
                </Text>
              </YStack>
            </XStack>

            {/* Next Occurrence */}
            <XStack space="$3" alignItems="center">
              <Clock size={20} color="$color" opacity={0.6} />
              <YStack>
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  Next Occurrence
                </Text>
                <Text fontSize="$4" fontWeight="600" color="$color">
                  {formatDate(recurring.nextOccurrence)}
                </Text>
              </YStack>
            </XStack>

            {/* Category */}
            <XStack space="$3" alignItems="center">
              <Tag size={20} color="$color" opacity={0.6} />
              <YStack>
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  Category
                </Text>
                <Text fontSize="$4" fontWeight="600" color="$color">
                  {recurring.category?.name || 'Uncategorized'}
                </Text>
              </YStack>
            </XStack>

            {/* Start Date */}
            <XStack space="$3" alignItems="center">
              <Calendar size={20} color="$color" opacity={0.6} />
              <YStack>
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  Start Date
                </Text>
                <Text fontSize="$4" fontWeight="600" color="$color">
                  {formatDate(recurring.startDate)}
                </Text>
              </YStack>
            </XStack>

            {/* End Date (if set) */}
            {recurring.endDate && (
              <XStack space="$3" alignItems="center">
                <Calendar size={20} color="$color" opacity={0.6} />
                <YStack>
                  <Text fontSize="$2" color="$color" opacity={0.5}>
                    End Date
                  </Text>
                  <Text fontSize="$4" fontWeight="600" color="$color">
                    {formatDate(recurring.endDate)}
                  </Text>
                </YStack>
              </XStack>
            )}

            {/* Last Processed (if any) */}
            {recurring.lastProcessedDate && (
              <YStack space="$1">
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  Last Processed
                </Text>
                <Text color="$color" opacity={0.7}>
                  {formatDate(recurring.lastProcessedDate)}
                </Text>
              </YStack>
            )}

            {/* Description */}
            {recurring.description && (
              <YStack space="$1">
                <Text fontSize="$2" color="$color" opacity={0.5}>
                  Description
                </Text>
                <Paragraph color="$color">
                  {recurring.description}
                </Paragraph>
              </YStack>
            )}
          </YStack>
        </YStack>
      </Card>

      {/* Action Buttons */}
      <YStack space="$3" marginTop="$4">
        {/* Skip & Toggle Row */}
        <XStack space="$3">
          <Button
            flex={1}
            size="$4"
            icon={<SkipForward size={18} />}
            onPress={handleSkip}
            disabled={!recurring.active || skipMutation.isPending}
          >
            {skipMutation.isPending ? 'Skipping...' : 'Skip Next'}
          </Button>
          <Button
            flex={1}
            size="$4"
            icon={recurring.active ? <Pause size={18} /> : <Play size={18} />}
            onPress={handleToggle}
            disabled={toggleMutation.isPending}
          >
            {toggleMutation.isPending ? '...' : recurring.active ? 'Pause' : 'Resume'}
          </Button>
        </XStack>

        {/* Edit & Delete Row */}
        <XStack space="$3">
          <Button
            flex={1}
            size="$4"
            icon={<Edit3 size={18} />}
            onPress={() => router.push({
              pathname: '/recurring/add' as any,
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
    </YStack>
  );
}
