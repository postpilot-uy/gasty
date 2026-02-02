# Gasty

A modern personal finance application for tracking expenses, managing budgets, and achieving savings goals. Available on web, iOS, and Android.

## Features

- **Expense Tracking** - Log transactions with categories, descriptions, and receipt images
- **Budget Management** - Set monthly budgets per category with alerts
- **Savings Goals** - Track progress towards financial goals
- **Recurring Transactions** - Automate tracking of subscriptions and regular income
- **Multi-Currency** - Track expenses in any currency with automatic conversion
- **Visual Reports** - Charts and insights to understand spending patterns
- **Cross-Platform** - Sync across web, iOS, and Android

## Tech Stack

| Component | Technology |
|-----------|------------|
| **Backend** | Java 21, Spring Boot 3.4, PostgreSQL |
| **Web** | Next.js 15, React 18, Tailwind CSS, Framer Motion |
| **Mobile** | React Native, Expo, Tamagui |
| **Shared** | TypeScript, React Query, Zustand |
| **Auth** | JWT with refresh tokens |
| **Payments** | PayPal Subscriptions |

## Project Structure

```
gasty/
├── apps/
│   ├── api/              # Spring Boot REST API
│   ├── web/              # Next.js web application
│   └── mobile/           # React Native Expo app
├── packages/
│   ├── design-system/    # Shared Tailwind preset & tokens
│   └── shared/           # Shared TypeScript utilities
├── docker-compose.yml    # Local development stack
└── .github/workflows/    # CI/CD pipelines
```

## Prerequisites

- Node.js 20+
- pnpm 9+
- Java 21+
- PostgreSQL 16+
- Docker (optional)

## Quick Start

### Option 1: Docker (Recommended)

```bash
# Copy environment file and set JWT_SECRET
cp .env.example .env
# Edit .env to set a secure JWT_SECRET

# Start all services
docker-compose up -d

# Access:
# - Web: http://localhost:3000
# - API: http://localhost:8080
# - Swagger: http://localhost:8080/swagger-ui.html
```

### Option 2: Manual Setup

#### Database

```bash
# Start PostgreSQL (or use an existing instance)
docker run -d --name gasty-db \
  -e POSTGRES_DB=gastos \
  -e POSTGRES_USER=gastos \
  -e POSTGRES_PASSWORD=gastos123 \
  -p 5432:5432 \
  postgres:16-alpine
```

#### Backend

```bash
cd apps/api

# Set environment variables (or create application-local.yml)
export DATABASE_URL=jdbc:postgresql://localhost:5432/gastos
export DATABASE_USERNAME=gastos
export DATABASE_PASSWORD=gastos123
export JWT_SECRET=your-secure-secret-key-at-least-32-characters

# Run
./gradlew bootRun
```

#### Web App

```bash
cd apps/web
pnpm install
pnpm dev
```

#### Mobile App

```bash
cd apps/mobile
pnpm install
npx expo start
```

## Available Scripts

### Root

```bash
pnpm web:dev         # Start web development server
pnpm web:build       # Build web for production
pnpm mobile:start    # Start Expo development server
pnpm mobile:ios      # Run on iOS simulator
pnpm mobile:android  # Run on Android emulator
pnpm api:dev         # Start Spring Boot in dev mode
pnpm api:build       # Build backend JAR
pnpm api:test        # Run backend tests
```

### Testing

```bash
# Backend tests
cd apps/api && ./gradlew test

# Web E2E tests
cd apps/web && pnpm test:e2e

# Web E2E with UI
cd apps/web && pnpm test:e2e:ui
```

## Environment Variables

### Backend

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL JDBC URL | `jdbc:postgresql://localhost:5432/gastos` |
| `DATABASE_USERNAME` | Database username | `postgres` |
| `DATABASE_PASSWORD` | Database password | `postgres` |
| `JWT_SECRET` | JWT signing secret (32+ chars) | **Required** |
| `CORS_ORIGINS` | Allowed CORS origins | `http://localhost:3000` |
| `PAYPAL_CLIENT_ID` | PayPal client ID | - |
| `PAYPAL_CLIENT_SECRET` | PayPal secret | - |
| `EXCHANGE_RATE_API_KEY` | Exchange rate API key | - |

### Web

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8080` |
| `NEXT_PUBLIC_APP_URL` | Public app URL | `http://localhost:3000` |

### Mobile

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_API_URL` | Backend API URL |

## Deployment

### Docker

```bash
# Build images
docker-compose build

# Production deployment
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Mobile Stores

```bash
cd apps/mobile

# Initialize EAS (first time)
eas init

# Build for testing
eas build --profile preview --platform all

# Build for production
eas build --profile production --platform all

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

## API Documentation

When running locally, access Swagger UI at:
- http://localhost:8080/swagger-ui.html

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT
