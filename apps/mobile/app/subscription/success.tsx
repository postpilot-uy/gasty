import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { H2, Paragraph, Spinner, YStack } from 'tamagui';
import { CheckCircle } from '@tamagui/lucide-icons';
import { subscriptionsApi } from '../../src/api/subscriptions';
import { useAuthStore } from '../../src/stores/auth';

export default function SubscriptionSuccessScreen() {
  const { subscription_id, token } = useLocalSearchParams<{ subscription_id?: string; token?: string }>();
  const { loadUser } = useAuthStore();
  const queryClient = useQueryClient();

  const activateMutation = useMutation({
    mutationFn: (subId: string) => subscriptionsApi.activate(subId),
    onSuccess: async () => {
      await loadUser();
      queryClient.invalidateQueries({ queryKey: ['current-subscription'] });
      // Navigate to profile after a short delay
      setTimeout(() => {
        router.replace('/(tabs)/profile');
      }, 2000);
    },
    onError: () => {
      // Even on error, try to refresh and redirect
      loadUser();
      setTimeout(() => {
        router.replace('/(tabs)/profile');
      }, 2000);
    },
  });

  useEffect(() => {
    // PayPal returns with subscription_id or token in the URL
    const subscriptionId = subscription_id || token;
    if (subscriptionId) {
      activateMutation.mutate(subscriptionId);
    } else {
      // No subscription ID, just refresh user and redirect
      loadUser();
      setTimeout(() => {
        router.replace('/(tabs)/profile');
      }, 2000);
    }
  }, [subscription_id, token]);

  return (
    <YStack flex={1} justifyContent="center" alignItems="center" padding="$6" backgroundColor="$background">
      <YStack space="$4" alignItems="center">
        {activateMutation.isPending ? (
          <>
            <Spinner size="large" />
            <H2 color="$color" textAlign="center">
              Activating Subscription...
            </H2>
          </>
        ) : (
          <>
            <CheckCircle size={64} color="$green10" />
            <H2 color="$color" textAlign="center">
              Subscription Activated!
            </H2>
            <Paragraph color="$color" opacity={0.7} textAlign="center">
              Thank you for subscribing. Redirecting to your profile...
            </Paragraph>
          </>
        )}
      </YStack>
    </YStack>
  );
}
