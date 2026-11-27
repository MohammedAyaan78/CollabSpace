# Nexvia Backend Dockerfile
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package specifications
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci

# Copy source code and configuration
COPY tsconfig.json ./
COPY src ./src/

# Generate Prisma Client and build TypeScript
RUN npx prisma generate --schema=prisma/schema.postgresql.prisma
RUN npm run build

# Production image
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY prisma ./prisma

EXPOSE 4000

CMD ["node", "dist/index.js"]

