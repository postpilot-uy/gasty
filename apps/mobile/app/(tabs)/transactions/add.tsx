import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Input,
  Label,
  RadioGroup,
  Spinner,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { DateInput } from '../../../src/components/DateInput';
import { CurrencySelector } from '../../../src/components/CurrencySelector';
import { transactionsApi } from '../../../src/api/transactions';
import { categoriesApi } from '../../../src/api/categories';
import { useAuthStore } from '../../../src/stores/auth';
import type { TransactionType, Category } from '../../../src/api/types';

export default function AddTransactionScreen() {
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isEditing = !!editId;

  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(user?.baseCurrency ?? 'USD');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [date, setDate] = useState(new Date());
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const { data: existingTransaction, isLoading: isLoadingTransaction } = useQuery({
    queryKey: ['transaction', editId],
    queryFn: () => transactionsApi.get(editId!),
    enabled: isEditing,
  });

  const { data: categories, isLoading: isLoadingCategories } = useQuery({
    queryKey: ['categories', type],
    queryFn: () => categoriesApi.list(type),
  });

  useEffect(() => {
    if (existingTransaction) {
      setType(existingTransaction.type);
      setAmount(existingTransaction.amount.toString());
      setCurrency(existingTransaction.currency);
      setCategoryId(existingTransaction.category?.id);
      setDate(new Date(existingTransaction.date));
      setDescription(existingTransaction.description || '');
    }
  }, [existingTransaction]);

  const createMutation = useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      router.back();
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: Parameters<typeof transactionsApi.update>[1]) =>
      transactionsApi.update(editId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction', editId] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      router.back();
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setError('');
    const data = {
      type,
      amount: parseFloat(amount),
      currency,
      categoryId,
      date: date.toISOString().split('T')[0],
      description: description || undefined,
    };

    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (isEditing && isLoadingTransaction) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <Spinner size="large" />
      </YStack>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        <YStack space="$4" backgroundColor="$background">
          <YStack space="$2">
            <Label color="$color">Type</Label>
            <RadioGroup value={type} onValueChange={(val) => setType(val as TransactionType)}>
              <XStack space="$4">
                <XStack alignItems="center" space="$2">
                  <RadioGroup.Item value="EXPENSE" id="expense" size="$4">
                    <RadioGroup.Indicator />
                  </RadioGroup.Item>
                  <Label htmlFor="expense" color="$color">
                    Expense
                  </Label>
                </XStack>
                <XStack alignItems="center" space="$2">
                  <RadioGroup.Item value="INCOME" id="income" size="$4">
                    <RadioGroup.Indicator />
                  </RadioGroup.Item>
                  <Label htmlFor="income" color="$color">
                    Income
                  </Label>
                </XStack>
              </XStack>
            </RadioGroup>
          </YStack>

          <XStack space="$3">
            <YStack space="$2" flex={1}>
              <Label color="$color">Amount</Label>
              <Input
                placeholder="0.00"
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
                size="$5"
              />
            </YStack>

            <YStack flex={1}>
              <CurrencySelector
                value={currency}
                onChange={setCurrency}
                label="Currency"
              />
            </YStack>
          </XStack>

          <YStack space="$2">
            <Label color="$color">Category</Label>
            {isLoadingCategories ? (
              <Spinner />
            ) : (
              <RadioGroup
                value={categoryId || ''}
                onValueChange={setCategoryId}
              >
                <YStack space="$2">
                  {categories?.map((cat: Category) => (
                    <XStack key={cat.id} alignItems="center" space="$2">
                      <RadioGroup.Item value={cat.id} id={cat.id} size="$3">
                        <RadioGroup.Indicator />
                      </RadioGroup.Item>
                      <Label htmlFor={cat.id} color="$color">
                        {cat.icon} {cat.name}
                      </Label>
                    </XStack>
                  ))}
                </YStack>
              </RadioGroup>
            )}
          </YStack>

          <YStack space="$2">
            <Label color="$color">Date</Label>
            <DateInput
              value={date}
              onChange={setDate}
              maximumDate={new Date()}
            />
          </YStack>

          <YStack space="$2">
            <Label color="$color">Description (optional)</Label>
            <Input
              placeholder="Add a note..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />
          </YStack>

          {error ? (
            <Text color="$red10" textAlign="center">
              {error}
            </Text>
          ) : null}

          <Button
            size="$5"
            theme="active"
            onPress={handleSubmit}
            disabled={isPending}
            marginTop="$2"
          >
            {isPending ? <Spinner color="$color" /> : isEditing ? 'Update' : 'Add Transaction'}
          </Button>
        </YStack>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
