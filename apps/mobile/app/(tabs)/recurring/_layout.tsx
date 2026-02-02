import { Stack } from 'expo-router';

export default function RecurringLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Recurring',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="add"
        options={{
          title: 'Add Recurring',
          headerShown: true,
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="[id]"
        options={{
          title: 'Details',
          headerShown: true,
        }}
      />
    </Stack>
  );
}
