import { useEffect } from 'react';
import { router } from 'expo-router';
import { H2, Paragraph, YStack } from 'tamagui';
import { XCircle } from '@tamagui/lucide-icons';

export default function SubscriptionCancelScreen() {
  useEffect(() => {
    // Redirect to profile after a short delay
    const timeout = setTimeout(() => {
      router.replace('/(tabs)/profile');
    }, 3000);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <YStack flex={1} justifyContent="center" alignItems="center" padding="$6" backgroundColor="$background">
      <YStack space="$4" alignItems="center">
        <XCircle size={64} color="$red10" />
        <H2 color="$color" textAlign="center">
          Payment Cancelled
        </H2>
        <Paragraph color="$color" opacity={0.7} textAlign="center">
          No worries! You can try again anytime. Redirecting...
        </Paragraph>
      </YStack>
    </YStack>
  );
}
