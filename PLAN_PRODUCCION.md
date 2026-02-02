# Plan de Producción - Gastos App 100% Comercial

## Objetivo
Llevar Gastos App a estado de producción comercial, lista para publicar en App Store, Play Store y web con monetización activa.

---

## ESTADO ACTUAL: 90% Completado

### ✅ Listo
- Backend API completo (Spring Boot)
- Web App completa (Next.js)
- Mobile App funcional (React Native/Expo)
- Multi-moneda implementado
- Transacciones recurrentes (Backend + Web)
- Sistema de suscripciones (PayPal)
- Tests E2E con Playwright

### ⏳ Pendiente para 100%
- [ ] Mobile: UI de transacciones recurrentes
- [ ] UI/UX: Empty states, toasts, loading skeletons
- [ ] Producción: Variables de entorno, builds optimizados
- [ ] Deployment: Docker, CI/CD
- [ ] Monetización: PayPal producción, precios regionales
- [ ] Stores: Configuración App Store / Play Store
- [ ] Landing Page: Marketing y conversión
- [ ] Analytics: Tracking de eventos
- [ ] Seguridad: Audit final
- [ ] Documentación: README, API docs

---

## FASE 1: Completar Mobile App
**Tiempo estimado: 3-4 horas**

### 1.1 Pantalla de Transacciones Recurrentes

```
Crear: apps/mobile/app/(tabs)/recurring/index.tsx
```

```typescript
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import {
  Button,
  Card,
  H4,
  Paragraph,
  Spinner,
  Text,
  XStack,
  YStack,
  Switch,
} from 'tamagui';
import { Plus, Calendar, Repeat, ChevronRight } from '@tamagui/lucide-icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { recurringApi } from '../../../src/api/recurring';
import { useCurrencyStore } from '../../../src/stores/currency';
import type { RecurringTransaction } from '../../../src/api/types';

const FREQUENCY_LABELS: Record<string, string> = {
  DAILY: 'Daily',
  WEEKLY: 'Weekly',
  BIWEEKLY: 'Every 2 weeks',
  MONTHLY: 'Monthly',
  YEARLY: 'Yearly',
};

export default function RecurringTransactionsScreen() {
  const queryClient = useQueryClient();
  const { formatAmount } = useCurrencyStore();
  const [filter, setFilter] = useState<'all' | 'active'>('active');

  const { data: transactions, isLoading, refetch } = useQuery({
    queryKey: ['recurring', filter],
    queryFn: () => recurringApi.list(filter === 'active' ? true : undefined),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      recurringApi.toggle(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
    },
  });

  const renderItem = ({ item }: { item: RecurringTransaction }) => (
    <Card
      elevate
      bordered
      marginBottom="$3"
      padding="$4"
      pressStyle={{ opacity: 0.8 }}
      onPress={() => router.push(`/recurring/${item.id}`)}
    >
      <XStack justifyContent="space-between" alignItems="flex-start">
        <YStack flex={1}>
          <Text fontWeight="600" fontSize="$5" color="$color">
            {item.description || 'No description'}
          </Text>
          <Text fontSize="$3" color="$gray10" marginTop="$1">
            {item.category?.name || 'Uncategorized'}
          </Text>
          <XStack alignItems="center" gap="$2" marginTop="$2">
            <Repeat size={14} color="$gray10" />
            <Text fontSize="$2" color="$gray10">
              {FREQUENCY_LABELS[item.frequency]}
            </Text>
            <Calendar size={14} color="$gray10" />
            <Text fontSize="$2" color="$gray10">
              Next: {new Date(item.nextOccurrence).toLocaleDateString()}
            </Text>
          </XStack>
        </YStack>
        <YStack alignItems="flex-end" gap="$2">
          <Text
            fontWeight="700"
            fontSize="$5"
            color={item.type === 'INCOME' ? '$green10' : '$color'}
          >
            {item.type === 'INCOME' ? '+' : '-'}{formatAmount(item.amount, item.currency)}
          </Text>
          <Switch
            size="$3"
            checked={item.active}
            onCheckedChange={(checked) =>
              toggleMutation.mutate({ id: item.id, active: checked })
            }
          />
        </YStack>
      </XStack>
    </Card>
  );

  return (
    <YStack flex={1} backgroundColor="$background" padding="$4">
      <XStack justifyContent="space-between" alignItems="center" marginBottom="$4">
        <H4 color="$color">Recurring</H4>
        <Button
          size="$3"
          icon={<Plus size={18} />}
          onPress={() => router.push('/recurring/add')}
        >
          Add
        </Button>
      </XStack>

      <XStack gap="$2" marginBottom="$4">
        <Button
          flex={1}
          size="$3"
          variant={filter === 'active' ? undefined : 'outlined'}
          onPress={() => setFilter('active')}
        >
          Active
        </Button>
        <Button
          flex={1}
          size="$3"
          variant={filter === 'all' ? undefined : 'outlined'}
          onPress={() => setFilter('all')}
        >
          All
        </Button>
      </XStack>

      {isLoading ? (
        <YStack flex={1} justifyContent="center" alignItems="center">
          <Spinner size="large" color="$primary" />
        </YStack>
      ) : (
        <FlatList
          data={transactions || []}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={refetch} />
          }
          ListEmptyComponent={
            <YStack flex={1} justifyContent="center" alignItems="center" paddingVertical="$8">
              <Repeat size={48} color="$gray8" />
              <Text color="$gray10" marginTop="$4" textAlign="center">
                No recurring transactions yet
              </Text>
              <Button
                marginTop="$4"
                onPress={() => router.push('/recurring/add')}
              >
                Create your first
              </Button>
            </YStack>
          }
        />
      )}
    </YStack>
  );
}
```

### 1.2 Pantalla de Agregar/Editar Recurring

```
Crear: apps/mobile/app/(tabs)/recurring/add.tsx
```

```typescript
import { useState, useEffect } from 'react';
import { Alert, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Button,
  Card,
  H4,
  Input,
  Label,
  Paragraph,
  Select,
  Separator,
  Spinner,
  Text,
  XStack,
  YStack,
} from 'tamagui';
import { Check, ChevronDown } from '@tamagui/lucide-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { recurringApi } from '../../../src/api/recurring';
import { categoriesApi } from '../../../src/api/categories';
import { CurrencySelector } from '../../../src/components/CurrencySelector';
import { useCurrencyStore } from '../../../src/stores/currency';
import type { RecurringTransactionRequest } from '../../../src/api/types';

const FREQUENCIES = [
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'BIWEEKLY', label: 'Every 2 weeks' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'YEARLY', label: 'Yearly' },
];

export default function AddRecurringScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const queryClient = useQueryClient();
  const { preferences } = useCurrencyStore();
  const isEditing = !!id;

  const [type, setType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(preferences?.baseCurrency || 'USD');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [frequency, setFrequency] = useState('MONTHLY');
  const [dayOfPeriod, setDayOfPeriod] = useState('1');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  });

  const { data: existing, isLoading: loadingExisting } = useQuery({
    queryKey: ['recurring', id],
    queryFn: () => recurringApi.get(id!),
    enabled: isEditing,
  });

  useEffect(() => {
    if (existing) {
      setType(existing.type);
      setAmount(existing.amount.toString());
      setCurrency(existing.currency);
      setDescription(existing.description || '');
      setCategoryId(existing.category?.id || '');
      setFrequency(existing.frequency);
      setDayOfPeriod(existing.dayOfPeriod?.toString() || '1');
      setStartDate(existing.startDate);
    }
  }, [existing]);

  const createMutation = useMutation({
    mutationFn: recurringApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
      Alert.alert('Success', 'Recurring transaction created');
      router.back();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to create');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: RecurringTransactionRequest) =>
      recurringApi.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recurring'] });
      Alert.alert('Success', 'Recurring transaction updated');
      router.back();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update');
    },
  });

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const data: RecurringTransactionRequest = {
      type,
      amount: parseFloat(amount),
      currency,
      description: description || undefined,
      categoryId: categoryId || undefined,
      frequency,
      dayOfPeriod: parseInt(dayOfPeriod) || undefined,
      startDate,
    };

    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredCategories = categories?.filter((c) => c.type === type) || [];
  const isLoading = createMutation.isPending || updateMutation.isPending;

  if (isEditing && loadingExisting) {
    return (
      <YStack flex={1} justifyContent="center" alignItems="center">
        <Spinner size="large" />
      </YStack>
    );
  }

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
      <YStack gap="$4">
        <H4 color="$color">{isEditing ? 'Edit' : 'New'} Recurring Transaction</H4>

        {/* Type */}
        <XStack gap="$2">
          <Button
            flex={1}
            theme={type === 'EXPENSE' ? 'red' : undefined}
            variant={type === 'EXPENSE' ? undefined : 'outlined'}
            onPress={() => setType('EXPENSE')}
          >
            Expense
          </Button>
          <Button
            flex={1}
            theme={type === 'INCOME' ? 'green' : undefined}
            variant={type === 'INCOME' ? undefined : 'outlined'}
            onPress={() => setType('INCOME')}
          >
            Income
          </Button>
        </XStack>

        {/* Amount + Currency */}
        <YStack gap="$2">
          <Label>Amount</Label>
          <XStack gap="$2">
            <Input
              flex={1}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
            />
            <YStack width={120}>
              <CurrencySelector
                value={currency}
                onChange={setCurrency}
                label=""
              />
            </YStack>
          </XStack>
        </YStack>

        {/* Description */}
        <YStack gap="$2">
          <Label>Description</Label>
          <Input
            value={description}
            onChangeText={setDescription}
            placeholder="What is this for?"
          />
        </YStack>

        {/* Category */}
        <YStack gap="$2">
          <Label>Category</Label>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <Select.Trigger iconAfter={ChevronDown}>
              <Select.Value placeholder="Select category" />
            </Select.Trigger>
            <Select.Content>
              <Select.ScrollUpButton />
              <Select.Viewport>
                {filteredCategories.map((cat, i) => (
                  <Select.Item key={cat.id} value={cat.id} index={i}>
                    <Select.ItemText>{cat.name}</Select.ItemText>
                    <Select.ItemIndicator>
                      <Check size={16} />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.Viewport>
              <Select.ScrollDownButton />
            </Select.Content>
          </Select>
        </YStack>

        {/* Frequency */}
        <YStack gap="$2">
          <Label>Frequency</Label>
          <Select value={frequency} onValueChange={setFrequency}>
            <Select.Trigger iconAfter={ChevronDown}>
              <Select.Value placeholder="Select frequency" />
            </Select.Trigger>
            <Select.Content>
              <Select.Viewport>
                {FREQUENCIES.map((freq, i) => (
                  <Select.Item key={freq.value} value={freq.value} index={i}>
                    <Select.ItemText>{freq.label}</Select.ItemText>
                    <Select.ItemIndicator>
                      <Check size={16} />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.Viewport>
            </Select.Content>
          </Select>
        </YStack>

        {/* Day of Period */}
        {(frequency === 'MONTHLY' || frequency === 'WEEKLY') && (
          <YStack gap="$2">
            <Label>
              {frequency === 'MONTHLY' ? 'Day of month' : 'Day of week'}
            </Label>
            <Input
              keyboardType="number-pad"
              value={dayOfPeriod}
              onChangeText={setDayOfPeriod}
              placeholder={frequency === 'MONTHLY' ? '1-31' : '1-7'}
            />
          </YStack>
        )}

        {/* Start Date */}
        <YStack gap="$2">
          <Label>Start Date</Label>
          <Input
            value={startDate}
            onChangeText={setStartDate}
            placeholder="YYYY-MM-DD"
          />
        </YStack>

        {/* Submit */}
        <Button
          size="$5"
          theme="active"
          onPress={handleSubmit}
          disabled={isLoading}
          icon={isLoading ? <Spinner size="small" /> : undefined}
        >
          {isLoading ? 'Saving...' : isEditing ? 'Update' : 'Create'}
        </Button>
      </YStack>
    </ScrollView>
  );
}
```

### 1.3 Agregar tab de Recurring en navegación

```
Modificar: apps/mobile/app/(tabs)/_layout.tsx
- Agregar Tab para Recurring entre Transactions y Profile
```

```typescript
// Agregar este Tab:
<Tabs.Screen
  name="recurring"
  options={{
    title: 'Recurring',
    tabBarIcon: ({ color, size }) => <Repeat color={color} size={size} />,
  }}
/>
```

### 1.4 Crear archivo de layout para recurring

```
Crear: apps/mobile/app/(tabs)/recurring/_layout.tsx
```

```typescript
import { Stack } from 'expo-router';

export default function RecurringLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ title: 'Recurring Transactions' }}
      />
      <Stack.Screen
        name="add"
        options={{ title: 'Add Recurring', presentation: 'modal' }}
      />
      <Stack.Screen
        name="[id]"
        options={{ title: 'Edit Recurring', presentation: 'modal' }}
      />
    </Stack>
  );
}
```

### Verificación Fase 1:
```bash
cd apps/mobile
npx expo start
# Navegar a tab Recurring
# Crear transacción recurrente
# Verificar que aparece en la lista
# Toggle active/inactive
```

---

## FASE 2: UI/UX Polish
**Tiempo estimado: 2-3 horas**

### 2.1 Empty State Component (Web)

```
Crear: apps/web/components/ui/empty-state.tsx
```

```typescript
'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4 text-center',
        className
      )}
    >
      <div className="w-20 h-20 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-neutral-400" />
      </div>

      <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
        {title}
      </h3>

      <p className="text-neutral-500 dark:text-neutral-400 max-w-sm mb-6">
        {description}
      </p>

      {actionLabel && (actionHref || onAction) && (
        actionHref ? (
          <Link
            href={actionHref}
            className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium rounded-xl hover:opacity-90 transition-opacity"
          >
            {actionLabel}
          </Link>
        ) : (
          <button
            onClick={onAction}
            className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium rounded-xl hover:opacity-90 transition-opacity"
          >
            {actionLabel}
          </button>
        )
      )}
    </motion.div>
  );
}
```

### 2.2 Skeleton Loader Component

```
Crear: apps/web/components/ui/skeleton.tsx
```

```typescript
import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-800',
        className
      )}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
      <div className="flex items-center gap-3 mb-4">
        <Skeleton className="w-10 h-10 rounded-lg" />
        <Skeleton className="h-4 w-24" />
      </div>
      <Skeleton className="h-8 w-32 mb-2" />
      <Skeleton className="h-3 w-20" />
    </div>
  );
}

export function SkeletonTransaction() {
  return (
    <div className="flex items-center gap-4 p-4">
      <Skeleton className="w-12 h-12 rounded-xl" />
      <div className="flex-1">
        <Skeleton className="h-4 w-32 mb-2" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-6 w-20" />
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
      <Skeleton className="h-6 w-40 mb-6" />
      <div className="flex items-end gap-2 h-48">
        {[40, 65, 45, 80, 55, 70, 60].map((h, i) => (
          <Skeleton key={i} className="flex-1" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}
```

### 2.3 Toast Notifications Setup

```bash
cd apps/web
npm install sonner
```

```
Modificar: apps/web/app/layout.tsx
```

```typescript
// Agregar import
import { Toaster } from 'sonner';

// Agregar dentro del body, después del children:
<Toaster
  position="top-right"
  toastOptions={{
    style: {
      background: 'var(--background)',
      color: 'var(--foreground)',
      border: '1px solid var(--border)',
    },
  }}
/>
```

### 2.4 Usar toasts en transacciones

```
Modificar: apps/web/app/(dashboard)/transactions/page.tsx
```

```typescript
// Agregar import
import { toast } from 'sonner';

// En createMutation onSuccess:
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: ['transactions'] });
  queryClient.invalidateQueries({ queryKey: ['summary'] });
  toast.success('Transaction created successfully');
  onClose();
},

// En deleteMutation:
const deleteMutation = useMutation({
  mutationFn: transactionsApi.delete,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['transactions'] });
    queryClient.invalidateQueries({ queryKey: ['summary'] });
    toast.success('Transaction deleted');
  },
  onError: () => {
    toast.error('Failed to delete transaction');
  },
});
```

### 2.5 Confirm Dialog Component

```
Crear: apps/web/components/ui/confirm-dialog.tsx
```

```typescript
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'info';
  isLoading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const variantStyles = {
    danger: 'bg-danger-600 hover:bg-danger-700',
    warning: 'bg-amber-600 hover:bg-amber-700',
    info: 'bg-primary-600 hover:bg-primary-700',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl shadow-xl overflow-hidden"
        >
          <div className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className={cn(
                'p-3 rounded-full',
                variant === 'danger' && 'bg-danger-100 dark:bg-danger-900/30',
                variant === 'warning' && 'bg-amber-100 dark:bg-amber-900/30',
                variant === 'info' && 'bg-primary-100 dark:bg-primary-900/30'
              )}>
                <AlertTriangle className={cn(
                  'w-6 h-6',
                  variant === 'danger' && 'text-danger-600',
                  variant === 'warning' && 'text-amber-600',
                  variant === 'info' && 'text-primary-600'
                )} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  {title}
                </h3>
              </div>
            </div>

            <p className="text-neutral-600 dark:text-neutral-400 mb-6">
              {description}
            </p>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
              >
                {cancelLabel}
              </button>
              <button
                onClick={onConfirm}
                disabled={isLoading}
                className={cn(
                  'flex-1 px-4 py-2.5 rounded-xl text-white font-medium transition-colors',
                  variantStyles[variant],
                  isLoading && 'opacity-50 cursor-not-allowed'
                )}
              >
                {isLoading ? 'Loading...' : confirmLabel}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
```

### Verificación Fase 2:
```bash
cd apps/web
npm run dev
# Crear transacción -> debe aparecer toast de éxito
# Eliminar transacción -> debe aparecer confirm dialog
# Página vacía debe mostrar EmptyState
```

---

## FASE 3: Configuración de Producción
**Tiempo estimado: 2-3 horas**

### 3.1 Variables de Entorno - Backend

```
Crear: apps/api/src/main/resources/application-prod.properties
```

```properties
# Server
server.port=${PORT:8080}

# Database
spring.datasource.url=${DATABASE_URL}
spring.datasource.username=${DATABASE_USER}
spring.datasource.password=${DATABASE_PASSWORD}
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# JWT
jwt.secret=${JWT_SECRET}
jwt.expiration=86400000

# PayPal Production
paypal.client-id=${PAYPAL_CLIENT_ID}
paypal.client-secret=${PAYPAL_CLIENT_SECRET}
paypal.mode=live
paypal.return-url=${APP_URL}/subscription/success
paypal.cancel-url=${APP_URL}/subscription/cancel

# Exchange Rate API
exchange-rate.api-key=${EXCHANGE_RATE_API_KEY}

# CORS
cors.allowed-origins=${CORS_ORIGINS:https://gasty.app}

# Logging
logging.level.root=WARN
logging.level.com.gastos=INFO
```

### 3.2 Variables de Entorno - Web

```
Crear: apps/web/.env.production
```

```env
NEXT_PUBLIC_API_URL=https://api.gasty.app
NEXT_PUBLIC_APP_URL=https://gasty.app
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_live_paypal_client_id
```

### 3.3 Docker - Backend

```
Crear: apps/api/Dockerfile
```

```dockerfile
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY gradle gradle
COPY gradlew build.gradle.kts settings.gradle.kts ./
RUN ./gradlew dependencies --no-daemon
COPY src src
RUN ./gradlew bootJar --no-daemon -x test

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar", "--spring.profiles.active=prod"]
```

### 3.4 Docker - Web

```
Crear: apps/web/Dockerfile
```

```dockerfile
FROM node:20-alpine AS base

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable pnpm && pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED 1
RUN corepack enable pnpm && pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
```

### 3.5 Docker Compose

```
Crear: docker-compose.yml (en raíz)
```

```yaml
version: '3.8'

services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: gastos
      POSTGRES_USER: ${DB_USER:-gastos}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-gastos123}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U gastos"]
      interval: 5s
      timeout: 5s
      retries: 5

  api:
    build: ./apps/api
    environment:
      DATABASE_URL: jdbc:postgresql://db:5432/gastos
      DATABASE_USER: ${DB_USER:-gastos}
      DATABASE_PASSWORD: ${DB_PASSWORD:-gastos123}
      JWT_SECRET: ${JWT_SECRET}
      PAYPAL_CLIENT_ID: ${PAYPAL_CLIENT_ID}
      PAYPAL_CLIENT_SECRET: ${PAYPAL_CLIENT_SECRET}
      EXCHANGE_RATE_API_KEY: ${EXCHANGE_RATE_API_KEY}
      CORS_ORIGINS: ${CORS_ORIGINS:-http://localhost:3000}
    ports:
      - "8080:8080"
    depends_on:
      db:
        condition: service_healthy

  web:
    build: ./apps/web
    environment:
      NEXT_PUBLIC_API_URL: ${API_URL:-http://localhost:8080}
    ports:
      - "3000:3000"
    depends_on:
      - api

volumes:
  postgres_data:
```

### 3.6 GitHub Actions CI/CD

```
Crear: .github/workflows/ci.yml
```

```yaml
name: CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  API_IMAGE: ghcr.io/${{ github.repository }}/api
  WEB_IMAGE: ghcr.io/${{ github.repository }}/web

jobs:
  test-api:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '21'
      - name: Run tests
        working-directory: ./apps/api
        run: ./gradlew test

  test-web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
          cache-dependency-path: apps/web/pnpm-lock.yaml
      - name: Install dependencies
        working-directory: ./apps/web
        run: pnpm install --frozen-lockfile
      - name: Run E2E tests
        working-directory: ./apps/web
        run: |
          pnpm exec playwright install --with-deps
          pnpm test:e2e

  build-and-push:
    needs: [test-api, test-web]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - name: Build and push API
        uses: docker/build-push-action@v5
        with:
          context: ./apps/api
          push: true
          tags: ${{ env.API_IMAGE }}:${{ github.sha }},${{ env.API_IMAGE }}:latest
      - name: Build and push Web
        uses: docker/build-push-action@v5
        with:
          context: ./apps/web
          push: true
          tags: ${{ env.WEB_IMAGE }}:${{ github.sha }},${{ env.WEB_IMAGE }}:latest
```

### Verificación Fase 3:
```bash
# Build local
docker-compose build
docker-compose up -d
# Verificar que corre en localhost:3000 y :8080

# Verificar CI
git add . && git commit -m "Add production config"
git push origin main
# Verificar que GitHub Actions pasa
```

---

## FASE 4: Landing Page Marketing
**Tiempo estimado: 3-4 horas**

### 4.1 Crear Landing Page

```
Crear: apps/web/app/(marketing)/page.tsx
```

```typescript
import Link from 'next/link';
import {
  Wallet,
  PieChart,
  Bell,
  Shield,
  Smartphone,
  Globe,
  Check,
  ArrowRight,
  Star,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-950/20 dark:to-accent-950/20" />
        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl sm:text-6xl font-bold text-neutral-900 dark:text-white mb-6">
              Take Control of Your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-accent-600">
                Finances
              </span>
            </h1>
            <p className="text-xl text-neutral-600 dark:text-neutral-400 mb-8">
              Track expenses, set budgets, achieve savings goals. The simple yet powerful app for managing your money.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold rounded-xl hover:opacity-90 transition-opacity"
              >
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white font-semibold rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-neutral-50 dark:bg-neutral-900">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-neutral-900 dark:text-white mb-16">
            Everything you need to manage money
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Wallet, title: 'Expense Tracking', desc: 'Easily log and categorize all your transactions' },
              { icon: PieChart, title: 'Visual Reports', desc: 'Understand your spending with beautiful charts' },
              { icon: Bell, title: 'Smart Alerts', desc: 'Get notified when approaching budget limits' },
              { icon: Shield, title: 'Bank-Level Security', desc: 'Your data is encrypted and protected' },
              { icon: Smartphone, title: 'Mobile & Web', desc: 'Access from any device, anytime' },
              { icon: Globe, title: 'Multi-Currency', desc: 'Track expenses in any currency' },
            ].map((f, i) => (
              <div key={i} className="bg-white dark:bg-neutral-800 p-6 rounded-2xl">
                <f.icon className="w-10 h-10 text-primary-600 mb-4" />
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-2">
                  {f.title}
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-neutral-900 dark:text-white mb-4">
            Simple, transparent pricing
          </h2>
          <p className="text-center text-neutral-600 dark:text-neutral-400 mb-16">
            Start free, upgrade when you need more
          </p>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free */}
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8">
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">Free</h3>
              <div className="mt-4 mb-6">
                <span className="text-4xl font-bold text-neutral-900 dark:text-white">$0</span>
                <span className="text-neutral-500">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {['50 transactions/month', 'Basic categories', '1 savings goal', 'Monthly summary'].map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                    <Check className="w-5 h-5 text-green-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="block w-full text-center py-3 border border-neutral-200 dark:border-neutral-700 rounded-xl font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800">
                Get Started
              </Link>
            </div>

            {/* Basic */}
            <div className="border-2 border-primary-500 rounded-2xl p-8 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary-500 text-white text-sm font-medium rounded-full">
                Popular
              </div>
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">Basic</h3>
              <div className="mt-4 mb-6">
                <span className="text-4xl font-bold text-neutral-900 dark:text-white">$1.99</span>
                <span className="text-neutral-500">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {['Unlimited transactions', 'Custom categories', 'Unlimited goals', 'Budgets', 'Reports'].map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                    <Check className="w-5 h-5 text-green-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="block w-full text-center py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700">
                Start Free Trial
              </Link>
            </div>

            {/* Pro */}
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl p-8">
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">Pro</h3>
              <div className="mt-4 mb-6">
                <span className="text-4xl font-bold text-neutral-900 dark:text-white">$4.99</span>
                <span className="text-neutral-500">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {['Everything in Basic', 'Bank sync', 'AI Insights', 'Priority support', 'Export data'].map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                    <Check className="w-5 h-5 text-green-500" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="block w-full text-center py-3 border border-neutral-200 dark:border-neutral-700 rounded-xl font-medium hover:bg-neutral-50 dark:hover:bg-neutral-800">
                Start Free Trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-neutral-900 dark:bg-neutral-800">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to take control?
          </h2>
          <p className="text-neutral-400 mb-8">
            Join thousands of users who are managing their finances smarter.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-neutral-900 font-semibold rounded-xl hover:opacity-90"
          >
            Start Your Free Trial
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 text-center text-neutral-500">
          <p>&copy; 2026 Gasty. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
```

### 4.2 Marketing Layout

```
Crear: apps/web/app/(marketing)/layout.tsx
```

```typescript
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
```

### Verificación Fase 4:
```bash
cd apps/web
npm run dev
# Visitar localhost:3000 (sin auth)
# Verificar que muestra landing page
# Click en "Start Free Trial" -> va a /register
```

---

## FASE 5: Mobile Builds para Stores
**Tiempo estimado: 2-3 horas**

### 5.1 Configurar EAS Build

```bash
cd apps/mobile
npm install -g eas-cli
eas login
eas build:configure
```

### 5.2 Actualizar app.json

```
Modificar: apps/mobile/app.json
```

```json
{
  "expo": {
    "name": "Gasty",
    "slug": "gasty",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.gasty.app",
      "buildNumber": "1",
      "infoPlist": {
        "NSCameraUsageDescription": "Used for scanning receipts",
        "NSPhotoLibraryUsageDescription": "Used for selecting receipt images"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "package": "com.gasty.app",
      "versionCode": 1,
      "permissions": ["CAMERA", "READ_EXTERNAL_STORAGE"]
    },
    "plugins": [
      "expo-router",
      "expo-secure-store"
    ],
    "extra": {
      "eas": {
        "projectId": "your-project-id"
      }
    }
  }
}
```

### 5.3 EAS Build Config

```
Crear: apps/mobile/eas.json
```

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": true
      }
    },
    "production": {
      "ios": {
        "resourceClass": "m-medium"
      },
      "android": {
        "buildType": "apk"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "your-app-store-connect-app-id"
      },
      "android": {
        "serviceAccountKeyPath": "./google-services.json"
      }
    }
  }
}
```

### 5.4 Build Commands

```bash
# iOS
eas build --platform ios --profile production

# Android
eas build --platform android --profile production

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

---

## FASE 6: Analytics y Monitoreo
**Tiempo estimado: 1-2 horas**

### 6.1 Instalar Analytics (Web)

```bash
cd apps/web
npm install @vercel/analytics
```

```
Modificar: apps/web/app/layout.tsx
```

```typescript
import { Analytics } from '@vercel/analytics/react';

// Agregar antes del cierre de body:
<Analytics />
```

### 6.2 Instalar Sentry (Error Tracking)

```bash
cd apps/web
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

### 6.3 Analytics Mobile

```bash
cd apps/mobile
npx expo install expo-analytics-amplitude
```

---

## FASE 7: Seguridad Final
**Tiempo estimado: 1 hora**

### 7.1 Security Headers (Web)

```
Modificar: apps/web/next.config.js
```

```javascript
const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
];

module.exports = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};
```

### 7.2 Rate Limiting (Backend)

```
Agregar a: apps/api/build.gradle.kts
```

```kotlin
implementation("com.bucket4j:bucket4j-core:8.7.0")
```

---

## FASE 8: Documentación
**Tiempo estimado: 1 hora**

### 8.1 README Principal

```
Actualizar: README.md
```

```markdown
# Gasty - Personal Finance App

A modern personal finance application for tracking expenses, budgets, and savings goals.

## Features

- 📊 Expense tracking with categories
- 💰 Budget management
- 🎯 Savings goals
- 🔄 Recurring transactions
- 💱 Multi-currency support
- 📱 Mobile apps (iOS/Android)
- 🌐 Web dashboard

## Tech Stack

- **Backend**: Java 21, Spring Boot 3.4, PostgreSQL
- **Web**: Next.js 14, React, Tailwind CSS
- **Mobile**: React Native, Expo, Tamagui

## Getting Started

### Prerequisites
- Node.js 20+
- Java 21+
- PostgreSQL 16+
- pnpm

### Development

\`\`\`bash
# Install dependencies
pnpm install

# Start backend
cd apps/api && ./gradlew bootRun

# Start web
cd apps/web && pnpm dev

# Start mobile
cd apps/mobile && npx expo start
\`\`\`

### Production

\`\`\`bash
docker-compose up -d
\`\`\`

## License

MIT
```

---

## Checklist Final

```
FASE 1 - Mobile Recurring
[ ] Crear index.tsx
[ ] Crear add.tsx
[ ] Crear _layout.tsx
[ ] Actualizar tabs layout
[ ] Probar flujo completo

FASE 2 - UI/UX
[ ] EmptyState component
[ ] Skeleton loaders
[ ] Toast notifications (sonner)
[ ] ConfirmDialog component
[ ] Implementar en páginas

FASE 3 - Producción
[ ] application-prod.properties
[ ] .env.production
[ ] Dockerfile API
[ ] Dockerfile Web
[ ] docker-compose.yml
[ ] GitHub Actions CI/CD

FASE 4 - Landing Page
[ ] Marketing layout
[ ] Landing page con pricing
[ ] SEO meta tags

FASE 5 - Mobile Stores
[ ] app.json actualizado
[ ] eas.json configurado
[ ] Build iOS
[ ] Build Android
[ ] Submit to stores

FASE 6 - Analytics
[ ] Vercel Analytics
[ ] Sentry error tracking
[ ] Mobile analytics

FASE 7 - Seguridad
[ ] Security headers
[ ] Rate limiting
[ ] HTTPS enforcement

FASE 8 - Documentación
[ ] README.md
[ ] API documentation
[ ] Environment variables docs
```

---

## Comandos de Ejecución para Claude Code

```bash
# Para ejecutar este plan paso a paso:

# Fase 1
cd apps/mobile
# Crear archivos según especificaciones arriba

# Fase 2
cd apps/web
npm install sonner
# Crear componentes

# Fase 3
# Crear archivos Docker y CI/CD

# Fase 4
# Crear landing page

# Fase 5
cd apps/mobile
eas build --platform all --profile production

# Tests finales
cd apps/web
npm run test:e2e
```

---

*Plan creado: Enero 2026*
*Target: 100% Comercial*
