import { Stack } from 'expo-router';

export default function ProfileLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Profile',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="upgrade"
        options={{
          title: 'Upgrade Plan',
          headerShown: true,
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="currency"
        options={{
          title: 'Currency Settings',
          headerShown: true,
        }}
      />
    </Stack>
  );
}
