import { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { Link, router } from 'expo-router';
import {
  Button,
  H1,
  Input,
  Label,
  Paragraph,
  Spinner,
  Stack,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { useAuthStore } from '../../src/stores/auth';
import { ApiError } from '../../src/api/client';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await login({ email, password });
      router.replace('/(tabs)');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <YStack flex={1} padding="$6" justifyContent="center" backgroundColor="$background">
        <YStack space="$4" marginBottom="$8">
          <H1 textAlign="center" color="$color">
            Gastos
          </H1>
          <Paragraph textAlign="center" color="$color" opacity={0.7}>
            Track your personal finances
          </Paragraph>
        </YStack>

        <YStack space="$4">
          <Stack space="$2">
            <Label htmlFor="email" color="$color">
              Email
            </Label>
            <Input
              id="email"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </Stack>

          <Stack space="$2">
            <Label htmlFor="password" color="$color">
              Password
            </Label>
            <Input
              id="password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
            />
          </Stack>

          {error ? (
            <Text color="$red10" textAlign="center">
              {error}
            </Text>
          ) : null}

          <Button
            size="$5"
            theme="active"
            onPress={handleLogin}
            disabled={isLoading}
            marginTop="$2"
          >
            {isLoading ? <Spinner color="$color" /> : 'Sign In'}
          </Button>

          <XStack justifyContent="center" space="$2" marginTop="$4">
            <Text color="$color" opacity={0.7}>
              Don't have an account?
            </Text>
            <Link href="/(auth)/register" asChild>
              <Text color="$blue10" fontWeight="600">
                Sign Up
              </Text>
            </Link>
          </XStack>
        </YStack>
      </YStack>
    </KeyboardAvoidingView>
  );
}
