# Plan de Implementación - Gastos App

## Objetivo
Finalizar Gastos App como aplicación profesional y utilizable, incluyendo tests E2E con Playwright.

---

## Estado Actual

### ✅ Completado
- [x] Backend Spring Boot (Auth, Transactions, Categories, Budgets, Savings, Reports, Subscriptions)
- [x] Backend Currency endpoints (currencies, exchange-rates/convert, exchange-rates/rate)
- [x] Backend User preferences (GET/PUT /api/users/me/preferences)
- [x] Web: Multi-moneda (CurrencySelector, useCurrencyStore, settings page)
- [x] Web: Dashboard con displayCurrency
- [x] Web: Transaction modal con selector de moneda
- [x] Web: formatCurrency con soporte ISO 4217

### ⏳ Pendiente
- [ ] Mobile: Multi-moneda
- [ ] Mobile: Transacciones recurrentes
- [ ] Web: Transacciones recurrentes
- [ ] Web: Pulir UI (empty states, loading states)
- [ ] Tests E2E con Playwright
- [ ] Validación completa del flujo

---

## FASE 1: Completar Multi-Moneda Mobile
**Prioridad: ALTA | Estimado: 2-3 horas**

### 1.1 Crear componente CurrencySelector para mobile
```
Archivo: apps/mobile/src/components/CurrencySelector.tsx
- Usar Tamagui Sheet/Select
- Mostrar símbolo + código + nombre
- Estilo consistente con el resto de la app
```

### 1.2 Crear store de monedas para mobile
```
Archivo: apps/mobile/src/stores/currency.ts
- Zustand store
- loadCurrencies(), getCurrency(), formatAmount()
- Sincronizar con user preferences
```

### 1.3 Crear API client de monedas
```
Archivo: apps/mobile/src/api/currencies.ts
- list(), get(), convert(), getRate()
- userPreferencesApi.get(), userPreferencesApi.update()
```

### 1.4 Actualizar tipos
```
Archivo: apps/mobile/src/api/types.ts
- Agregar Currency, ConversionResponse, UserPreferences interfaces
- Actualizar Transaction con currency, baseCurrencyAmount
```

### 1.5 Actualizar pantalla de agregar transacción
```
Archivo: apps/mobile/app/(tabs)/transactions/add.tsx
- Integrar CurrencySelector
- Default a user.baseCurrency
- Enviar currency en el request
```

### 1.6 Crear pantalla de configuración de moneda
```
Archivo: apps/mobile/app/(tabs)/profile/currency.tsx
- Base currency selector
- Display currency selector
- Locale/format selector (es-MX, pt-BR, etc.)
```

### 1.7 Actualizar profile/index.tsx
```
- Agregar link a configuración de moneda
- Mostrar moneda actual del usuario
```

### Verificación Fase 1:
```bash
# En mobile app:
1. Ir a Profile -> Currency Settings
2. Cambiar base currency a MXN
3. Crear nueva transacción -> debe default a MXN
4. Ver dashboard -> montos deben mostrarse correctamente
```

---

## FASE 2: Transacciones Recurrentes
**Prioridad: ALTA | Estimado: 4-5 horas**

### 2.1 Backend - Modelo y Repository
```
Archivos:
- src/main/java/com/gastos/model/RecurringTransaction.java
  - id, userId, amount, currency, description, categoryId
  - frequency (DAILY, WEEKLY, BIWEEKLY, MONTHLY, YEARLY)
  - dayOfMonth/dayOfWeek (según frequency)
  - startDate, endDate (nullable)
  - lastProcessedDate, nextOccurrence
  - active (boolean)

- src/main/java/com/gastos/repository/RecurringTransactionRepository.java
```

### 2.2 Backend - DTOs
```
Archivos:
- src/main/java/com/gastos/dto/recurring/RecurringTransactionRequest.java
- src/main/java/com/gastos/dto/recurring/RecurringTransactionResponse.java
```

### 2.3 Backend - Service
```
Archivo: src/main/java/com/gastos/service/RecurringTransactionService.java
- create(), update(), delete(), list()
- processRecurringTransactions() - método para job scheduler
- calculateNextOccurrence()
```

### 2.4 Backend - Controller
```
Archivo: src/main/java/com/gastos/controller/RecurringTransactionController.java
- GET /api/recurring-transactions
- POST /api/recurring-transactions
- PUT /api/recurring-transactions/{id}
- DELETE /api/recurring-transactions/{id}
- POST /api/recurring-transactions/{id}/skip - saltar próxima ocurrencia
```

### 2.5 Backend - Scheduled Job
```
Archivo: src/main/java/com/gastos/scheduler/RecurringTransactionScheduler.java
- @Scheduled para ejecutar diariamente
- Procesar transacciones que deben crearse hoy
- Actualizar nextOccurrence
```

### 2.6 Web - API Client
```
Archivo: apps/web/lib/api/recurring.ts
```

### 2.7 Web - Página de transacciones recurrentes
```
Archivo: apps/web/app/(dashboard)/recurring/page.tsx
- Lista de transacciones recurrentes
- Modal para crear/editar
- Toggle para activar/desactivar
- Indicador de próxima ocurrencia
```

### 2.8 Web - Componente de creación
```
Archivo: apps/web/components/recurring/RecurringTransactionModal.tsx
- Form con: amount, description, category, currency
- Frequency selector
- Start date, optional end date
- Preview de próximas 3 ocurrencias
```

### 2.9 Mobile - Implementación equivalente
```
Archivos:
- apps/mobile/src/api/recurring.ts
- apps/mobile/app/(tabs)/recurring/index.tsx
- apps/mobile/app/(tabs)/recurring/add.tsx
```

### Verificación Fase 2:
```bash
1. Crear transacción recurrente mensual de $100
2. Verificar que aparece en la lista
3. Simular job (o esperar) y verificar que se crea la transacción
4. Desactivar y verificar que no se creen más
```

---

## FASE 3: Pulir UI/UX
**Prioridad: MEDIA | Estimado: 2-3 horas**

### 3.1 Empty States con ilustraciones
```
Crear componente: apps/web/components/ui/empty-state.tsx
- SVG ilustración simple
- Mensaje contextual
- CTA button

Implementar en:
- Dashboard (sin transacciones)
- Transactions page (lista vacía)
- Categories page (sin categorías custom)
- Reports (sin data)
```

### 3.2 Loading states mejorados
```
Crear componente: apps/web/components/ui/skeleton.tsx
- Skeleton loader para cards
- Skeleton para listas
- Skeleton para charts

Reemplazar Loader2 spinners por skeletons en:
- Dashboard
- Transactions
- Reports
```

### 3.3 Toast notifications
```
Usar sonner o react-hot-toast
- Success: "Transaction created"
- Error: "Failed to save"
- Info: "Budget limit reached"
```

### 3.4 Confirmación de acciones destructivas
```
Componente: apps/web/components/ui/confirm-dialog.tsx
- Usar para delete transaction
- Usar para cancel subscription
```

### 3.5 Mobile - Mismas mejoras
```
- Empty states con ilustraciones
- Toast notifications (Tamagui Toast)
- Confirm dialogs
```

### Verificación Fase 3:
```bash
1. Dashboard vacío debe mostrar ilustración + CTA
2. Loading debe mostrar skeletons, no spinners
3. Crear transacción debe mostrar toast de éxito
4. Eliminar transacción debe pedir confirmación
```

---

## FASE 4: Tests E2E con Playwright
**Prioridad: ALTA | Estimado: 4-5 horas**

### 4.1 Setup Playwright
```bash
cd apps/web
npm init playwright@latest
```

```
Archivos a crear:
- apps/web/playwright.config.ts
- apps/web/e2e/
```

### 4.2 Configuración
```typescript
// apps/web/playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 5'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### 4.3 Test: Autenticación
```typescript
// apps/web/e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should register a new user', async ({ page }) => {
    await page.goto('/register');
    await page.fill('[name="name"]', 'Test User');
    await page.fill('[name="email"]', `test-${Date.now()}@example.com`);
    await page.fill('[name="password"]', 'Password123!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');
    await expect(page.locator('h1')).toContainText('Good');
  });

  test('should login existing user', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'demo@gasty.app');
    await page.fill('[name="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'wrong@email.com');
    await page.fill('[name="password"]', 'wrongpass');
    await page.click('button[type="submit"]');
    await expect(page.locator('[class*="danger"]')).toBeVisible();
  });

  test('should logout', async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.fill('[name="email"]', 'demo@gasty.app');
    await page.fill('[name="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');

    // Logout
    await page.goto('/settings');
    await page.click('text=Log out');
    await expect(page).toHaveURL('/login');
  });
});
```

### 4.4 Test: Transacciones
```typescript
// apps/web/e2e/transactions.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Transactions', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[name="email"]', 'demo@gasty.app');
    await page.fill('[name="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');
  });

  test('should create expense transaction', async ({ page }) => {
    await page.goto('/transactions');
    await page.click('text=Add Transaction');

    // Fill form
    await page.click('text=Expense');
    await page.fill('[name="amount"]', '50.00');
    await page.fill('[name="description"]', 'Test expense');
    await page.selectOption('select', { label: 'Food' });

    await page.click('button:has-text("Add Transaction")');

    // Verify in list
    await expect(page.locator('text=Test expense')).toBeVisible();
    await expect(page.locator('text=$50')).toBeVisible();
  });

  test('should create income transaction', async ({ page }) => {
    await page.goto('/transactions');
    await page.click('text=Add Transaction');

    await page.click('text=Income');
    await page.fill('[name="amount"]', '1000.00');
    await page.fill('[name="description"]', 'Salary');

    await page.click('button:has-text("Add Transaction")');

    await expect(page.locator('text=Salary')).toBeVisible();
  });

  test('should filter transactions by type', async ({ page }) => {
    await page.goto('/transactions');

    await page.click('button:has-text("Income")');
    await expect(page.locator('[data-type="expense"]')).toHaveCount(0);

    await page.click('button:has-text("Expenses")');
    await expect(page.locator('[data-type="income"]')).toHaveCount(0);
  });

  test('should edit transaction', async ({ page }) => {
    await page.goto('/transactions');

    // Hover and click edit
    const firstTransaction = page.locator('[class*="group"]').first();
    await firstTransaction.hover();
    await firstTransaction.locator('button:has([class*="Edit"])').click();

    // Edit amount
    await page.fill('[name="amount"]', '75.00');
    await page.click('button:has-text("Save")');

    await expect(page.locator('text=$75')).toBeVisible();
  });

  test('should delete transaction', async ({ page }) => {
    await page.goto('/transactions');

    const description = await page.locator('[class*="group"]').first().locator('p').first().textContent();

    // Delete
    const firstTransaction = page.locator('[class*="group"]').first();
    await firstTransaction.hover();

    page.on('dialog', dialog => dialog.accept());
    await firstTransaction.locator('button:has([class*="Trash"])').click();

    // Verify removed
    await expect(page.locator(`text=${description}`)).toHaveCount(0);
  });
});
```

### 4.5 Test: Multi-moneda
```typescript
// apps/web/e2e/currency.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Multi-Currency', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'demo@gasty.app');
    await page.fill('[name="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');
  });

  test('should change base currency in settings', async ({ page }) => {
    await page.goto('/settings/currency');

    // Change to MXN
    await page.click('[class*="CurrencySelector"]');
    await page.click('text=MXN');
    await page.click('button:has-text("Save")');

    await expect(page.locator('text=Saved')).toBeVisible();
  });

  test('should create transaction with different currency', async ({ page }) => {
    await page.goto('/transactions');
    await page.click('text=Add Transaction');

    await page.fill('[name="amount"]', '100');

    // Change currency
    await page.click('[class*="CurrencySelector"]');
    await page.click('text=EUR');

    await page.fill('[name="description"]', 'Euro expense');
    await page.click('button:has-text("Add Transaction")');

    // Verify shows EUR
    await expect(page.locator('text=€100')).toBeVisible();
  });

  test('should display amounts in display currency on dashboard', async ({ page }) => {
    // First set display currency
    await page.goto('/settings/currency');
    await page.locator('[class*="CurrencySelector"]').nth(1).click();
    await page.click('text=USD');
    await page.click('button:has-text("Save")');

    // Go to dashboard
    await page.goto('/');

    // Amounts should show USD symbol
    await expect(page.locator('text=$')).toBeVisible();
  });
});
```

### 4.6 Test: Dashboard
```typescript
// apps/web/e2e/dashboard.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'demo@gasty.app');
    await page.fill('[name="password"]', 'demo123');
    await page.click('button[type="submit"]');
  });

  test('should display stats cards', async ({ page }) => {
    await expect(page.locator('text=Total Balance')).toBeVisible();
    await expect(page.locator('text=Income')).toBeVisible();
    await expect(page.locator('text=Expenses')).toBeVisible();
  });

  test('should show greeting based on time', async ({ page }) => {
    const hour = new Date().getHours();
    if (hour < 12) {
      await expect(page.locator('h1')).toContainText('Good morning');
    } else if (hour < 18) {
      await expect(page.locator('h1')).toContainText('Good afternoon');
    } else {
      await expect(page.locator('h1')).toContainText('Good evening');
    }
  });

  test('should navigate to transactions from Add button', async ({ page }) => {
    await page.click('text=Add Transaction');
    await expect(page).toHaveURL('/transactions');
  });

  test('should show category breakdown', async ({ page }) => {
    await expect(page.locator('text=Spending by Category')).toBeVisible();
  });
});
```

### 4.7 Test: Flujo completo E2E
```typescript
// apps/web/e2e/full-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Full User Flow', () => {
  const testEmail = `test-${Date.now()}@example.com`;

  test('complete user journey', async ({ page }) => {
    // 1. Register
    await page.goto('/register');
    await page.fill('[name="name"]', 'E2E Test User');
    await page.fill('[name="email"]', testEmail);
    await page.fill('[name="password"]', 'TestPass123!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');

    // 2. Configure currency
    await page.goto('/settings/currency');
    await page.click('[class*="CurrencySelector"]');
    await page.click('text=MXN');
    await page.click('button:has-text("Save")');
    await expect(page.locator('text=Saved')).toBeVisible();

    // 3. Add income
    await page.goto('/transactions');
    await page.click('text=Add Transaction');
    await page.click('text=Income');
    await page.fill('[name="amount"]', '50000');
    await page.fill('[name="description"]', 'Salario mensual');
    await page.click('button:has-text("Add Transaction")');
    await expect(page.locator('text=Salario mensual')).toBeVisible();

    // 4. Add expenses
    await page.click('text=Add Transaction');
    await page.click('text=Expense');
    await page.fill('[name="amount"]', '5000');
    await page.fill('[name="description"]', 'Renta');
    await page.click('button:has-text("Add Transaction")');

    await page.click('text=Add Transaction');
    await page.fill('[name="amount"]', '2000');
    await page.fill('[name="description"]', 'Comida');
    await page.click('button:has-text("Add Transaction")');

    // 5. Check dashboard
    await page.goto('/');
    await expect(page.locator('text=Total Balance')).toBeVisible();
    // Balance should be 50000 - 5000 - 2000 = 43000
    await expect(page.locator('text=MX$43,000')).toBeVisible();

    // 6. Check reports (Premium feature - should show gate)
    await page.goto('/reports');
    await expect(page.locator('text=Advanced Reports')).toBeVisible();

    // 7. View categories
    await page.goto('/categories');
    await expect(page).toHaveURL('/categories');

    // 8. Logout
    await page.goto('/settings');
    await page.click('text=Log out');
    await expect(page).toHaveURL('/login');

    // 9. Login again
    await page.fill('[name="email"]', testEmail);
    await page.fill('[name="password"]', 'TestPass123!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');

    // Data should persist
    await expect(page.locator('text=MX$43,000')).toBeVisible();
  });
});
```

### 4.8 Scripts en package.json
```json
// apps/web/package.json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:headed": "playwright test --headed",
    "test:e2e:report": "playwright show-report"
  }
}
```

### Verificación Fase 4:
```bash
cd apps/web
npm run test:e2e
# Todos los tests deben pasar

npm run test:e2e:report
# Ver reporte HTML con screenshots
```

---

## FASE 5: Validación Final
**Prioridad: ALTA | Estimado: 1-2 horas**

### 5.1 Checklist funcional
```
[ ] Auth: Register, Login, Logout funcionan
[ ] Transactions: CRUD completo
[ ] Transactions: Multi-moneda funciona
[ ] Categories: CRUD completo
[ ] Dashboard: Muestra stats correctos
[ ] Dashboard: Usa display currency
[ ] Settings: Cambiar moneda funciona
[ ] Settings: Cambiar locale funciona
[ ] Reportes: Muestra datos correctos (Premium)
[ ] Budgets: CRUD funciona (Premium)
[ ] Savings Goals: CRUD funciona (Premium)
[ ] Subscription: Upgrade flow funciona
```

### 5.2 Checklist técnico
```
[ ] No hay errores en console del browser
[ ] No hay warnings de React
[ ] Build de producción funciona: npm run build
[ ] API responde < 500ms
[ ] Mobile app corre sin crashes
[ ] Dark mode funciona en todas las páginas
```

### 5.3 Checklist de seguridad
```
[ ] JWT expira correctamente
[ ] Rutas protegidas redirigen a login
[ ] No se exponen datos de otros usuarios
[ ] Passwords hasheados en DB
[ ] CORS configurado correctamente
```

---

## Comandos de Ejecución

### Backend
```bash
cd apps/api
./gradlew bootRun
# Corre en http://localhost:8080
```

### Web
```bash
cd apps/web
npm run dev
# Corre en http://localhost:3000
```

### Mobile
```bash
cd apps/mobile
npx expo start
# Escanear QR o usar emulador
```

### Tests
```bash
cd apps/web
npm run test:e2e
```

---

## Notas para Claude Code

1. **Itera fase por fase** - No saltes fases
2. **Verifica antes de avanzar** - Ejecuta la verificación de cada fase
3. **Mantén consistencia** - Usa los mismos patterns de código existentes
4. **Commits frecuentes** - Commit al final de cada subfase
5. **Documenta cambios** - Actualiza este PLAN.md marcando tareas completadas

---

## Progreso

- [ ] FASE 1: Multi-Moneda Mobile
- [ ] FASE 2: Transacciones Recurrentes
- [ ] FASE 3: Pulir UI/UX
- [ ] FASE 4: Tests E2E Playwright
- [ ] FASE 5: Validación Final

---

*Plan creado: Enero 2026*
*Última actualización: Pendiente*
