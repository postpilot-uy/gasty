import { useState, useEffect } from 'react';
import { Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import {
  Button,
  Card,
  H4,
  Paragraph,
  Separator,
  Text,
  YStack,
  XStack,
  Spinner,
} from 'tamagui';
import { Check, Globe, DollarSign, Eye } from '@tamagui/lucide-icons';
import { CurrencySelector } from '../../../src/components/CurrencySelector';
import { useCurrencyStore } from '../../../src/stores/currency';

const LOCALES = [
  { code: 'en-US', name: 'English (US)', example: '$1,234.56' },
  { code: 'es-MX', name: 'Spanish (Mexico)', example: '$1,234.56' },
  { code: 'es-ES', name: 'Spanish (Spain)', example: '1.234,56 €' },
  { code: 'pt-BR', name: 'Portuguese (Brazil)', example: 'R$ 1.234,56' },
  { code: 'en-GB', name: 'English (UK)', example: '£1,234.56' },
  { code: 'de-DE', name: 'German', example: '1.234,56 €' },
  { code: 'fr-FR', name: 'French', example: '1 234,56 €' },
  { code: 'ja-JP', name: 'Japanese', example: '¥1,234' },
];

export default function CurrencySettingsScreen() {
  const { preferences, updatePreferences, isLoading, loadPreferences, formatAmount } = useCurrencyStore();

  const [baseCurrency, setBaseCurrency] = useState(preferences?.baseCurrency || 'USD');
  const [displayCurrency, setDisplayCurrency] = useState(preferences?.displayCurrency || '');
  const [locale, setLocale] = useState(preferences?.locale || 'en-US');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  useEffect(() => {
    if (preferences) {
      setBaseCurrency(preferences.baseCurrency);
      setDisplayCurrency(preferences.displayCurrency || '');
      setLocale(preferences.locale);
    }
  }, [preferences]);

  const handleSave = async () => {
    setIsSaving(true);
    const success = await updatePreferences({
      baseCurrency,
      displayCurrency: displayCurrency || null,
      locale,
    });
    setIsSaving(false);

    if (success) {
      Alert.alert('Success', 'Currency settings saved successfully');
      router.back();
    } else {
      Alert.alert('Error', 'Failed to save currency settings');
    }
  };

  const hasChanges =
    baseCurrency !== preferences?.baseCurrency ||
    (displayCurrency || null) !== (preferences?.displayCurrency || null) ||
    locale !== preferences?.locale;

  if (isLoading && !preferences) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <Spinner size="large" color="$primary" />
      </YStack>
    );
  }

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
      <YStack flex={1} backgroundColor="$background" gap="$4">
        {/* Base Currency */}
        <Card elevate bordered padding="$4">
          <YStack gap="$3">
            <XStack alignItems="center" gap="$2">
              <DollarSign size={20} color="$blue10" />
              <H4 color="$color">Base Currency</H4>
            </XStack>
            <Paragraph color="$color" opacity={0.6} fontSize="$2">
              Your primary currency for tracking expenses. New transactions will default to this currency.
            </Paragraph>
            <Separator />
            <CurrencySelector
              value={baseCurrency}
              onChange={setBaseCurrency}
              label=""
            />
          </YStack>
        </Card>

        {/* Display Currency */}
        <Card elevate bordered padding="$4">
          <YStack gap="$3">
            <XStack alignItems="center" gap="$2">
              <Eye size={20} color="$purple10" />
              <H4 color="$color">Display Currency</H4>
            </XStack>
            <Paragraph color="$color" opacity={0.6} fontSize="$2">
              Optional. Show all amounts converted to this currency on the dashboard. Leave empty to show in base currency.
            </Paragraph>
            <Separator />
            <CurrencySelector
              value={displayCurrency}
              onChange={setDisplayCurrency}
              label=""
            />
            {displayCurrency && displayCurrency !== baseCurrency && (
              <Button
                size="$3"
                variant="outlined"
                onPress={() => setDisplayCurrency('')}
              >
                Clear (use base currency)
              </Button>
            )}
          </YStack>
        </Card>

        {/* Locale */}
        <Card elevate bordered padding="$4">
          <YStack gap="$3">
            <XStack alignItems="center" gap="$2">
              <Globe size={20} color="$green10" />
              <H4 color="$color">Number Format</H4>
            </XStack>
            <Paragraph color="$color" opacity={0.6} fontSize="$2">
              Choose how numbers and currencies are formatted.
            </Paragraph>
            <Separator />
            <YStack gap="$2">
              {LOCALES.map((loc) => (
                <XStack
                  key={loc.code}
                  padding="$3"
                  backgroundColor={locale === loc.code ? '$blue2' : '$gray2'}
                  borderRadius="$3"
                  borderWidth={locale === loc.code ? 2 : 1}
                  borderColor={locale === loc.code ? '$blue8' : '$gray6'}
                  pressStyle={{ opacity: 0.8 }}
                  onPress={() => setLocale(loc.code)}
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <YStack>
                    <Text fontWeight="600" color="$color">
                      {loc.name}
                    </Text>
                    <Text fontSize="$2" color="$gray10">
                      Example: {loc.example}
                    </Text>
                  </YStack>
                  {locale === loc.code && <Check size={20} color="$blue10" />}
                </XStack>
              ))}
            </YStack>
          </YStack>
        </Card>

        {/* Preview */}
        {hasChanges && (
          <Card elevate bordered padding="$4" backgroundColor="$blue2">
            <YStack gap="$2">
              <Text fontWeight="600" color="$blue10">
                Preview
              </Text>
              <Text color="$color">
                {formatAmount(1234.56, baseCurrency)}
              </Text>
            </YStack>
          </Card>
        )}

        {/* Save Button */}
        <Button
          size="$5"
          theme="active"
          onPress={handleSave}
          disabled={isSaving || !hasChanges}
          icon={isSaving ? <Spinner size="small" color="white" /> : undefined}
        >
          {isSaving ? 'Saving...' : 'Save Settings'}
        </Button>
      </YStack>
    </ScrollView>
  );
}
