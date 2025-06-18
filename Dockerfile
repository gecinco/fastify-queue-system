# Base stage
FROM node:20-alpine AS base

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

# Build stage
FROM base AS build

RUN npm ci
COPY . .
RUN npm run build

# API stage
FROM base AS api

COPY --from=build /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/server.js"]

# Worker stage
FROM base AS worker

COPY --from=build /app/dist ./dist

CMD ["node", "dist/workers/index.js"]
