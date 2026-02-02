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

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuthStore();

  const handleRegister = async () => {
    if (!email || !password) {
      setError('Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await register({ email, password, name: name || undefined });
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
        <YStack space="$4" marginBottom="$6">
          <H1 textAlign="center" color="$color">
            Create Account
          </H1>
          <Paragraph textAlign="center" color="$color" opacity={0.7}>
            Start tracking your finances today
          </Paragraph>
        </YStack>

        <YStack space="$4">
          <Stack space="$2">
            <Label htmlFor="name" color="$color">
              Name (optional)
            </Label>
            <Input
              id="name"
              placeholder="Enter your name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoComplete="name"
            />
          </Stack>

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
              placeholder="Enter your password (min 8 chars)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="new-password"
            />
          </Stack>

          <Stack space="$2">
            <Label htmlFor="confirmPassword" color="$color">
              Confirm Password
            </Label>
            <Input
              id="confirmPassword"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              autoComplete="new-password"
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
            onPress={handleRegister}
            disabled={isLoading}
            marginTop="$2"
          >
            {isLoading ? <Spinner color="$color" /> : 'Create Account'}
          </Button>

          <XStack justifyContent="center" space="$2" marginTop="$4">
            <Text color="$color" opacity={0.7}>
              Already have an account?
            </Text>
            <Link href="/(auth)/login" asChild>
              <Text color="$blue10" fontWeight="600">
                Sign In
              </Text>
            </Link>
          </XStack>
        </YStack>
      </YStack>
    </KeyboardAvoidingView>
  );
}
