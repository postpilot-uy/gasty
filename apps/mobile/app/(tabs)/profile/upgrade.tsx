import { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as WebBrowser from 'expo-web-browser';
import {
  Button,
  H2,
  H4,
  Paragraph,
  Separator,
  Spinner,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { LinearGradient } from 'tamagui/linear-gradient';
import {
  Check,
  Crown,
  Target,
  PiggyBank,
  BarChart3,
  FolderPlus,
  Sparkles,
} from '@tamagui/lucide-icons';
import { subscriptionsApi, type SubscriptionPlan } from '../../../src/api/subscriptions';
import { useAuthStore } from '../../../src/stores/auth';
import { GlassCard } from '../../../src/components/GlassCard';

const premiumFeatures = [
  { icon: Target, text: 'Budget planning & alerts' },
  { icon: PiggyBank, text: 'Unlimited savings goals' },
  { icon: FolderPlus, text: 'Unlimited categories' },
  { icon: BarChart3, text: 'Advanced reports & trends' },
];

const freeFeatures = [
  'Unlimited transactions',
  '1 savings goal',
  '3 custom categories',
  'Basic monthly summary',
];

export default function UpgradeScreen() {
  const { user, loadUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const { data: plans, isLoading } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: subscriptionsApi.getPlans,
  });

  const { data: currentSubscription } = useQuery({
    queryKey: ['current-subscription'],
    queryFn: subscriptionsApi.getCurrent,
  });

  const createMutation = useMutation({
    mutationFn: subscriptionsApi.create,
    onSuccess: async (data) => {
      await WebBrowser.openBrowserAsync(data.approvalUrl);
      await loadUser();
      queryClient.invalidateQueries({ queryKey: ['current-subscription'] });
    },
    onError: (error: Error) => {
      Alert.alert('Error', error.message);
    },
  });

  const cancelMutation = useMutation({
    mutationFn: subscriptionsApi.cancel,
    onSuccess: async () => {
      await loadUser();
      queryClient.invalidateQueries({ queryKey: ['current-subscription'] });
      Alert.alert('Subscription Cancelled', 'Your subscription has been cancelled. You will retain access until the end of your billing period.');
    },
    onError: (error: Error) => {
      Alert.alert('Error', error.message);
    },
  });

  const handleSubscribe = (planId: string) => {
    setSelectedPlan(planId);
    createMutation.mutate(planId);
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Subscription',
      'Are you sure you want to cancel your subscription?',
      [
        { text: 'Keep Subscription', style: 'cancel' },
        { text: 'Cancel', style: 'destructive', onPress: () => cancelMutation.mutate() },
      ]
    );
  };

  const groupedPlans = plans?.reduce((acc, plan) => {
    if (!acc[plan.tier]) {
      acc[plan.tier] = { monthly: null, annual: null };
    }
    if (plan.annual) {
      acc[plan.tier].annual = plan;
    } else {
      acc[plan.tier].monthly = plan;
    }
    return acc;
  }, {} as Record<string, { monthly: SubscriptionPlan | null; annual: SubscriptionPlan | null }>);

  if (isLoading) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor="$background">
        <Spinner size="large" color="$primary" />
      </YStack>
    );
  }

  const hasActiveSubscription = currentSubscription?.active;
  const premiumPlan = groupedPlans?.PREMIUM;

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }}>
      <LinearGradient
        colors={['$background', '$backgroundHover']}
        start={[0, 0]}
        end={[0, 1]}
        position="absolute"
        top={0}
        left={0}
        right={0}
        height={350}
      />

      <YStack padding="$4" space="$5">
        {/* Header */}
        <YStack space="$3" alignItems="center" paddingTop="$6">
          <YStack
            padding="$3"
            backgroundColor="$warning"
            borderRadius="$5"
            shadowColor="$warning"
            shadowOffset={{ width: 0, height: 4 }}
            shadowOpacity={0.3}
            shadowRadius={8}
          >
            <Crown size={32} color="$background" />
          </YStack>

          <H2 color="$color" textAlign="center">
            Upgrade to Premium
          </H2>

          <Paragraph color="$color" opacity={0.7} textAlign="center" maxWidth={280}>
            Unlock powerful features to take control of your finances
          </Paragraph>
        </YStack>

        {/* Current Subscription Banner */}
        {hasActiveSubscription && (
          <GlassCard padding="$4">
            <XStack space="$3" alignItems="center">
              <YStack
                padding="$2"
                backgroundColor="$success"
                borderRadius="$3"
              >
                <Check size={18} color="white" />
              </YStack>
              <YStack flex={1}>
                <Text fontWeight="600" color="$color">
                  {currentSubscription.planDisplayName}
                </Text>
                <Text color="$color" opacity={0.6} fontSize="$2">
                  Active until {currentSubscription.endDate
                    ? new Date(currentSubscription.endDate).toLocaleDateString()
                    : 'renewal'}
                </Text>
              </YStack>
            </XStack>
          </GlassCard>
        )}

        {/* Premium Features Card */}
        <LinearGradient
          colors={['#8b5cf6', '#06b6d4']}
          start={[0, 0]}
          end={[1, 1]}
          borderRadius="$6"
          padding="$5"
          position="relative"
          overflow="hidden"
        >
          {/* Decorative circles */}
          <YStack
            position="absolute"
            top={-40}
            right={-40}
            width={120}
            height={120}
            borderRadius={60}
            backgroundColor="rgba(255,255,255,0.1)"
          />
          <YStack
            position="absolute"
            bottom={-20}
            left={-20}
            width={80}
            height={80}
            borderRadius={40}
            backgroundColor="rgba(255,255,255,0.05)"
          />

          <YStack space="$4" zIndex={1}>
            <XStack alignItems="center" space="$2">
              <Sparkles size={20} color="white" />
              <H4 color="white">Premium Features</H4>
            </XStack>

            <YStack space="$3">
              {premiumFeatures.map((feature, index) => (
                <XStack key={index} space="$3" alignItems="center">
                  <YStack
                    padding="$2"
                    backgroundColor="rgba(255,255,255,0.2)"
                    borderRadius="$3"
                  >
                    <feature.icon size={16} color="white" />
                  </YStack>
                  <Text color="white" fontSize="$3" fontWeight="500">
                    {feature.text}
                  </Text>
                </XStack>
              ))}
            </YStack>
          </YStack>
        </LinearGradient>

        {/* Pricing Options */}
        {premiumPlan && (
          <YStack space="$3">
            {/* Yearly - Best Value */}
            {premiumPlan.annual && (
              <GlassCard elevated padding="$4" pressStyle={{ scale: 0.98 }}>
                <YStack space="$3">
                  <XStack justifyContent="space-between" alignItems="center">
                    <YStack>
                      <XStack alignItems="center" space="$2">
                        <H4 color="$color">Yearly</H4>
                        <YStack
                          paddingHorizontal="$2"
                          paddingVertical="$1"
                          backgroundColor="$success"
                          borderRadius="$4"
                        >
                          <Text color="white" fontSize={10} fontWeight="700">
                            SAVE 33%
                          </Text>
                        </YStack>
                      </XStack>
                      <Text color="$color" opacity={0.6} fontSize="$2">
                        Best value
                      </Text>
                    </YStack>
                    <YStack alignItems="flex-end">
                      <Text color="$color" fontSize="$7" fontWeight="700">
                        ${premiumPlan.annual.price.toFixed(2)}
                      </Text>
                      <Text color="$color" opacity={0.5} fontSize="$1">
                        per year
                      </Text>
                    </YStack>
                  </XStack>

                  <Button
                    size="$4"
                    backgroundColor="$primary"
                    color="white"
                    onPress={() => handleSubscribe('PREMIUM_ANNUAL')}
                    disabled={createMutation.isPending || user?.subscriptionTier === 'PREMIUM'}
                  >
                    {createMutation.isPending && selectedPlan === 'PREMIUM_ANNUAL' ? (
                      <Spinner color="white" />
                    ) : user?.subscriptionTier === 'PREMIUM' ? (
                      'Current Plan'
                    ) : (
                      'Get Yearly'
                    )}
                  </Button>
                </YStack>
              </GlassCard>
            )}

            {/* Monthly */}
            {premiumPlan.monthly && (
              <GlassCard padding="$4" pressStyle={{ scale: 0.98 }}>
                <YStack space="$3">
                  <XStack justifyContent="space-between" alignItems="center">
                    <YStack>
                      <H4 color="$color">Monthly</H4>
                      <Text color="$color" opacity={0.6} fontSize="$2">
                        Flexible option
                      </Text>
                    </YStack>
                    <YStack alignItems="flex-end">
                      <Text color="$color" fontSize="$7" fontWeight="700">
                        ${premiumPlan.monthly.price.toFixed(2)}
                      </Text>
                      <Text color="$color" opacity={0.5} fontSize="$1">
                        per month
                      </Text>
                    </YStack>
                  </XStack>

                  <Button
                    size="$4"
                    variant="outlined"
                    borderColor="$primary"
                    color="$primary"
                    onPress={() => handleSubscribe('PREMIUM_MONTHLY')}
                    disabled={createMutation.isPending || user?.subscriptionTier === 'PREMIUM'}
                  >
                    {createMutation.isPending && selectedPlan === 'PREMIUM_MONTHLY' ? (
                      <Spinner color="$primary" />
                    ) : user?.subscriptionTier === 'PREMIUM' ? (
                      'Current Plan'
                    ) : (
                      'Get Monthly'
                    )}
                  </Button>
                </YStack>
              </GlassCard>
            )}
          </YStack>
        )}

        {/* Free Plan Comparison */}
        <GlassCard padding="$4">
          <YStack space="$3">
            <H4 color="$color" opacity={0.8}>Free Plan Includes</H4>
            <YStack space="$2">
              {freeFeatures.map((feature, index) => (
                <XStack key={index} space="$2" alignItems="center">
                  <Check size={14} color="$color" opacity={0.5} />
                  <Text color="$color" opacity={0.6} fontSize="$2">
                    {feature}
                  </Text>
                </XStack>
              ))}
            </YStack>
          </YStack>
        </GlassCard>

        {/* Cancel Subscription */}
        {hasActiveSubscription && currentSubscription.status !== 'CANCELLED' && (
          <Button
            size="$4"
            variant="outlined"
            borderColor="$danger"
            color="$danger"
            onPress={handleCancel}
            disabled={cancelMutation.isPending}
          >
            {cancelMutation.isPending ? <Spinner color="$danger" /> : 'Cancel Subscription'}
          </Button>
        )}

        {/* Footer */}
        <YStack alignItems="center" space="$2">
          <Paragraph color="$color" opacity={0.5} fontSize="$1" textAlign="center">
            7-day money-back guarantee. Cancel anytime.
          </Paragraph>
          <Paragraph color="$color" opacity={0.4} fontSize="$1" textAlign="center">
            Payments processed securely via PayPal
          </Paragraph>
        </YStack>
      </YStack>
    </ScrollView>
  );
}
