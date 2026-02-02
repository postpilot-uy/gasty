import { Stack } from 'expo-router';

export default function TransactionsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Transactions',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="[id]"
        options={{
          title: 'Transaction Details',
          headerShown: true,
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="add"
        options={{
          title: 'Add Transaction',
          headerShown: true,
          presentation: 'modal',
        }}
      />
    </Stack>
  );
}
