import { useEffect, useState } from 'react';
import { Modal, FlatList, Pressable } from 'react-native';
import { Button, Text, YStack, XStack, Input, Sheet } from 'tamagui';
import { Check, ChevronDown, Search } from '@tamagui/lucide-icons';
import { useCurrencyStore } from '../stores/currency';
import type { Currency } from '../api/types';

interface CurrencySelectorProps {
  value: string;
  onChange: (currency: string) => void;
  label?: string;
  disabled?: boolean;
}

export function CurrencySelector({
  value,
  onChange,
  label = 'Currency',
  disabled = false,
}: CurrencySelectorProps) {
  const { currencies, loadCurrencies, isLoading } = useCurrencyStore();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadCurrencies();
  }, [loadCurrencies]);

  const selectedCurrency = currencies.find((c) => c.code === value);

  const filteredCurrencies = currencies.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (currency: Currency) => {
    onChange(currency.code);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <YStack gap="$1.5">
      {label && (
        <Text fontSize="$3" color="$gray11" fontWeight="500">
          {label}
        </Text>
      )}

      <Button
        size="$4"
        backgroundColor="$gray3"
        borderWidth={1}
        borderColor="$gray6"
        disabled={disabled || isLoading}
        onPress={() => setIsOpen(true)}
        justifyContent="space-between"
        paddingHorizontal="$3"
      >
        <XStack alignItems="center" gap="$2">
          {selectedCurrency ? (
            <>
              <Text fontSize="$5">{selectedCurrency.symbol}</Text>
              <Text fontWeight="600">{selectedCurrency.code}</Text>
            </>
          ) : (
            <Text color="$gray10">Select currency</Text>
          )}
        </XStack>
        <ChevronDown size="$1" color="$gray10" />
      </Button>

      <Sheet
        open={isOpen}
        onOpenChange={setIsOpen}
        snapPoints={[80]}
        dismissOnSnapToBottom
      >
        <Sheet.Overlay />
        <Sheet.Frame padding="$4">
          <Sheet.Handle />

          <YStack gap="$4" flex={1}>
            <Text fontSize="$6" fontWeight="700">
              Select Currency
            </Text>

            <XStack
              backgroundColor="$gray3"
              borderRadius="$3"
              paddingHorizontal="$3"
              alignItems="center"
              gap="$2"
            >
              <Search size="$1" color="$gray10" />
              <Input
                flex={1}
                size="$4"
                placeholder="Search currencies..."
                value={search}
                onChangeText={setSearch}
                backgroundColor="transparent"
                borderWidth={0}
              />
            </XStack>

            <FlatList
              data={filteredCurrencies}
              keyExtractor={(item) => item.code}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <Pressable onPress={() => handleSelect(item)}>
                  <XStack
                    padding="$3"
                    backgroundColor={item.code === value ? '$blue2' : 'transparent'}
                    borderRadius="$3"
                    alignItems="center"
                    gap="$3"
                  >
                    <Text fontSize="$5" width={40}>
                      {item.symbol}
                    </Text>
                    <YStack flex={1}>
                      <Text fontWeight="600">{item.code}</Text>
                      <Text fontSize="$2" color="$gray10">
                        {item.name}
                      </Text>
                    </YStack>
                    {item.code === value && <Check size="$1" color="$blue10" />}
                  </XStack>
                </Pressable>
              )}
              ListEmptyComponent={
                <YStack padding="$4" alignItems="center">
                  <Text color="$gray10">
                    {isLoading ? 'Loading currencies...' : 'No currencies found'}
                  </Text>
                </YStack>
              }
            />
          </YStack>
        </Sheet.Frame>
      </Sheet>
    </YStack>
  );
}
