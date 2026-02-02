# Dockerfile for Next.js web app
# Build from monorepo root: docker build -f apps/web/Dockerfile .

FROM node:20-alpine AS base

# Dependencies stage
FROM base AS deps
WORKDIR /app

# Enable pnpm for the build
RUN corepack enable pnpm

# Copy workspace files
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/web/package.json ./apps/web/
COPY packages/design-system/package.json ./packages/design-system/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Builder stage
FROM base AS builder
WORKDIR /app

# Enable pnpm for the build
RUN corepack enable pnpm

# Copy installed dependencies
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/web/node_modules ./apps/web/node_modules
COPY --from=deps /app/packages/design-system/node_modules ./packages/design-system/node_modules

# Copy source code
COPY apps/web ./apps/web
COPY packages/design-system ./packages/design-system
COPY package.json pnpm-workspace.yaml ./

# Set environment for build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Build the app
WORKDIR /app/apps/web
RUN pnpm build

# Runner stage - use npm to install production deps instead of copying pnpm symlinks
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy standalone output (server.js and .next directory, without node_modules)
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone/server.js ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone/.next ./.next

# Install production dependencies using npm (avoids pnpm symlink issues)
# Next.js standalone needs: next, react, react-dom
RUN npm install --omit=dev next@15.0.3 react@18.3.1 react-dom@18.3.1

# Copy public assets
COPY --from=builder /app/apps/web/public ./public

# Copy static assets
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# The standalone output creates server.js at root
CMD ["node", "server.js"]
