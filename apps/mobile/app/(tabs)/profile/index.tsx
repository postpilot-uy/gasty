import { Alert } from 'react-native';
import { router } from 'expo-router';
import {
  Avatar,
  Button,
  Card,
  H2,
  Paragraph,
  Separator,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { LogOut, Mail, Crown, User, Sparkles, Settings, DollarSign } from '@tamagui/lucide-icons';
import { useAuthStore } from '../../../src/stores/auth';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'PREMIUM':
        return '$blue10';
      case 'PRO':
        return '$purple10';
      default:
        return '$gray10';
    }
  };

  return (
    <YStack flex={1} backgroundColor="$background" padding="$4">
      <Card elevate bordered padding="$6">
        <YStack space="$4" alignItems="center">
          <Avatar circular size="$10">
            {user?.avatarUrl ? (
              <Avatar.Image src={user.avatarUrl} />
            ) : (
              <Avatar.Fallback backgroundColor="$blue5">
                <User size={48} color="$blue10" />
              </Avatar.Fallback>
            )}
          </Avatar>

          <YStack alignItems="center" space="$1">
            <H2 color="$color">{user?.name || 'User'}</H2>
            <XStack space="$1" alignItems="center">
              <Mail size={14} color="$color" opacity={0.6} />
              <Text color="$color" opacity={0.6}>
                {user?.email}
              </Text>
            </XStack>
          </YStack>

          <XStack
            backgroundColor={`${getTierColor(user?.subscriptionTier || 'FREE')}20`}
            paddingHorizontal="$3"
            paddingVertical="$1"
            borderRadius="$4"
            space="$1"
            alignItems="center"
          >
            <Crown size={14} color={getTierColor(user?.subscriptionTier || 'FREE')} />
            <Text
              color={getTierColor(user?.subscriptionTier || 'FREE')}
              fontWeight="600"
              fontSize="$2"
            >
              {user?.subscriptionTier || 'FREE'} Plan
            </Text>
          </XStack>
        </YStack>
      </Card>

      <Card elevate bordered padding="$4" marginTop="$4">
        <YStack space="$3">
          <Text color="$color" fontWeight="600" fontSize="$4">
            Subscription
          </Text>
          <Separator />
          {user?.subscriptionTier === 'FREE' ? (
            <Button
              size="$4"
              theme="blue"
              icon={<Sparkles size={18} />}
              onPress={() => router.push('/(tabs)/profile/upgrade')}
            >
              Upgrade to Premium
            </Button>
          ) : (
            <Button
              size="$4"
              icon={<Settings size={18} />}
              onPress={() => router.push('/(tabs)/profile/upgrade')}
            >
              Manage Subscription
            </Button>
          )}
        </YStack>
      </Card>

      <Card elevate bordered padding="$4" marginTop="$4">
        <YStack space="$3">
          <Text color="$color" fontWeight="600" fontSize="$4">
            Settings
          </Text>
          <Separator />
          <Button
            size="$4"
            icon={<DollarSign size={18} />}
            onPress={() => router.push('/profile/currency' as any)}
          >
            Currency Settings
          </Button>
        </YStack>
      </Card>

      <YStack flex={1} justifyContent="flex-end" paddingBottom="$4">
        <Button
          size="$5"
          theme="red"
          icon={<LogOut size={20} />}
          onPress={handleLogout}
        >
          Logout
        </Button>

        <Text
          textAlign="center"
          color="$color"
          opacity={0.4}
          fontSize="$2"
          marginTop="$4"
        >
          Gastos v1.0.0
        </Text>
      </YStack>
    </YStack>
  );
}
