import { useState, useEffect } from 'react';
import { ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Input,
  Label,
  Separator,
  Spinner,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { recurringApi } from '../../../src/api/recurring';
import { categoriesApi } from '../../../src/api/categories';
import { CurrencySelector } from '../../../src/components/CurrencySelector';
import { useCurrencyStore } from '../../../src/stores/currency';
import { useAuthStore } from '../../../src/stores/auth';
import type {
  TransactionType,
  RecurringFrequency,
  RecurringTransactionRequest,
  Category,
} from '../../../src/api/types';

const FREQUENCY_OPTIONS: { value: RecurringFrequency; label: string }[] = [
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'BIWEEKLY', label: 'Bi-weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'YEARLY', label: 'Yearly' },
];

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function AddRecurringScreen() {
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { loadCurrencies } = useCurrencyStore();

  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(user?.baseCurrency || 'USD');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<RecurringFrequency>('MONTHLY');
  const [dayOfPeriod, setDayOfPeriod] = useState<number | undefined>(undefined);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    loadCurrencies();
  }, [loadCurrencies]);

  const { data: existingRecurring } = useQuery({
    queryKey: ['recurring', editId],
    queryFn: () => recurringApi.get(editId!),
    enabled: !!editId,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list(),
  });

  // Populate form when editing
  useEffect(() => {
    if (existingRecurring) {
      setType(existingRecurring.type);
      setAmount(existingRecurring.amount.toString());
      setCurrency(existingRecurring.currency);
      setCategoryId(existingRecurring.category?.id || '');
      setDescription(existingRecurring.description || '');
      setFrequency(existingRecurring.frequency);
      setDayOfPeriod(existingRecurring.dayOfPeriod ?? undefined);
      setStartDate(existingRecurring.startDate);
      setEndDate(existingRecurring.endDate || '');
    }
  }, [existingRecurring]);

  const createMutation = useMutation({
    mutationFn: recurringApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
      router.back();
    },
    onError: (error) => {
      Alert.alert('Error', error.message || 'Failed to create recurring transaction');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: RecurringTransactionRequest }) =>
      recurringApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
      router.back();
    },
    onError: (error) => {
      Alert.alert('Error', error.message || 'Failed to update recurring transaction');
    },
  });

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const data: RecurringTransactionRequest = {
      type,
      amount: parseFloat(amount),
      currency,
      categoryId: categoryId || undefined,
      description: description || undefined,
      frequency,
      dayOfPeriod,
      startDate,
      endDate: endDate || undefined,
    };

    if (editId) {
      updateMutation.mutate({ id: editId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredCategories = (categories || []).filter((c: Category) => c.type === type);
  const isLoading = createMutation.isPending || updateMutation.isPending;

  // Calculate preview dates
  const getPreviewDates = () => {
    if (!startDate) return [];
    const dates: string[] = [];
    let current = new Date(startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (current < today) {
      current = today;
    }

    for (let i = 0; i < 3; i++) {
      dates.push(current.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      switch (frequency) {
        case 'DAILY':
          current.setDate(current.getDate() + 1);
          break;
        case 'WEEKLY':
          current.setDate(current.getDate() + 7);
          break;
        case 'BIWEEKLY':
          current.setDate(current.getDate() + 14);
          break;
        case 'MONTHLY':
          current.setMonth(current.getMonth() + 1);
          break;
        case 'YEARLY':
          current.setFullYear(current.getFullYear() + 1);
          break;
      }
    }
    return dates;
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        <YStack space="$4">
          {/* Type Toggle */}
          <XStack space="$2">
            <Button
              flex={1}
              size="$4"
              theme={type === 'EXPENSE' ? 'red' : undefined}
              onPress={() => setType('EXPENSE')}
            >
              Expense
            </Button>
            <Button
              flex={1}
              size="$4"
              theme={type === 'INCOME' ? 'green' : undefined}
              onPress={() => setType('INCOME')}
            >
              Income
            </Button>
          </XStack>

          {/* Amount */}
          <YStack space="$2">
            <Label>Amount</Label>
            <Input
              size="$4"
              keyboardType="decimal-pad"
              placeholder="0.00"
              value={amount}
              onChangeText={setAmount}
            />
          </YStack>

          {/* Currency */}
          <CurrencySelector value={currency} onChange={setCurrency} />

          {/* Description */}
          <YStack space="$2">
            <Label>Description</Label>
            <Input
              size="$4"
              placeholder="e.g., Netflix subscription"
              value={description}
              onChangeText={setDescription}
            />
          </YStack>

          {/* Category */}
          <YStack space="$2">
            <Label>Category</Label>
            <XStack flexWrap="wrap" gap="$2">
              <Button
                size="$3"
                theme={categoryId === '' ? 'active' : undefined}
                onPress={() => setCategoryId('')}
              >
                None
              </Button>
              {filteredCategories.map((cat: Category) => (
                <Button
                  key={cat.id}
                  size="$3"
                  theme={categoryId === cat.id ? 'active' : undefined}
                  onPress={() => setCategoryId(cat.id)}
                >
                  {cat.name}
                </Button>
              ))}
            </XStack>
          </YStack>

          <Separator />

          {/* Frequency */}
          <YStack space="$2">
            <Label>Frequency</Label>
            <XStack flexWrap="wrap" gap="$2">
              {FREQUENCY_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  size="$3"
                  theme={frequency === opt.value ? 'active' : undefined}
                  onPress={() => setFrequency(opt.value)}
                >
                  {opt.label}
                </Button>
              ))}
            </XStack>
          </YStack>

          {/* Day of Week (for WEEKLY) */}
          {frequency === 'WEEKLY' && (
            <YStack space="$2">
              <Label>Day of Week</Label>
              <XStack gap="$1">
                {DAY_LABELS.map((day, index) => (
                  <Button
                    key={day}
                    flex={1}
                    size="$3"
                    theme={dayOfPeriod === index + 1 ? 'active' : undefined}
                    onPress={() => setDayOfPeriod(index + 1)}
                  >
                    {day}
                  </Button>
                ))}
              </XStack>
            </YStack>
          )}

          {/* Day of Month (for MONTHLY) */}
          {frequency === 'MONTHLY' && (
            <YStack space="$2">
              <Label>Day of Month</Label>
              <Input
                size="$4"
                keyboardType="number-pad"
                placeholder="e.g., 15 (defaults to start date)"
                value={dayOfPeriod?.toString() || ''}
                onChangeText={(val) => setDayOfPeriod(val ? parseInt(val) : undefined)}
              />
            </YStack>
          )}

          {/* Start Date */}
          <YStack space="$2">
            <Label>Start Date</Label>
            <Input
              size="$4"
              placeholder="YYYY-MM-DD"
              value={startDate}
              onChangeText={setStartDate}
            />
          </YStack>

          {/* End Date */}
          <YStack space="$2">
            <Label>End Date (optional)</Label>
            <Input
              size="$4"
              placeholder="YYYY-MM-DD"
              value={endDate}
              onChangeText={setEndDate}
            />
          </YStack>

          {/* Preview */}
          <YStack space="$2" padding="$3" backgroundColor="$gray3" borderRadius="$4">
            <Text fontSize="$2" fontWeight="600" color="$gray11">
              Next 3 occurrences:
            </Text>
            <XStack gap="$2" flexWrap="wrap">
              {getPreviewDates().map((date, i) => (
                <Text key={i} fontSize="$2" color="$color" backgroundColor="$gray5" paddingHorizontal="$2" paddingVertical="$1" borderRadius="$2">
                  {date}
                </Text>
              ))}
            </XStack>
          </YStack>

          {/* Submit */}
          <Button
            size="$5"
            theme="active"
            onPress={handleSubmit}
            disabled={isLoading}
            icon={isLoading ? <Spinner /> : undefined}
          >
            {isLoading ? 'Saving...' : editId ? 'Save Changes' : 'Create Recurring Transaction'}
          </Button>
        </YStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
