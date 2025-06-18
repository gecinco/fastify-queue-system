# Queue System with Fastify + BullMQ

Robust queue processing system using Fastify, BullMQ, and Redis. Demonstrates asynchronous processing, retries, dead-letter queues, and scalable workers.

## Concepts Demonstrated

- **Message Queues** with BullMQ and Redis
- **Asynchronous and parallel Workers**
- **Automatic Retries** with exponential backoff
- **Dead Letter Queue (DLQ)** for failed messages
- **Rate Limiting** for processing
- **Scheduled/Delayed Jobs**
- **Queue Priorities**
- **Dashboard** for monitoring (Bull Board)
- **Graceful Shutdown** of workers
- **Lifecycle Events and Hooks**
- **Unit and integration tests**

## Technologies

- Node.js + TypeScript
- Fastify
- BullMQ
- Redis
- Bull Board (Dashboard)
- Docker & Docker Compose
- Vitest (testing)
- Zod (validation)

## Project Structure

```
fastify-queue-workers/
├── src/
│   ├── config/                 # Configuration
│   │   ├── env.ts
│   │   └── redis.ts
│   ├── queues/                 # Queue definitions
│   │   ├── index.ts
│   │   ├── email.queue.ts
│   │   ├── notification.queue.ts
│   │   ├── report.queue.ts
│   │   └── image.queue.ts
│   ├── workers/                # Processing workers
│   │   ├── index.ts
│   │   ├── email.worker.ts
│   │   ├── notification.worker.ts
│   │   ├── report.worker.ts
│   │   └── image.worker.ts
│   ├── jobs/                   # Job types and schemas
│   │   ├── email.job.ts
│   │   ├── notification.job.ts
│   │   ├── report.job.ts
│   │   └── image.job.ts
│   ├── routes/                 # API routes
│   │   ├── index.ts
│   │   ├── email.routes.ts
│   │   ├── notification.routes.ts
│   │   ├── report.routes.ts
│   │   └── health.routes.ts
│   ├── plugins/                # Fastify plugins
│   │   ├── bullboard.ts
│   │   └── swagger.ts
│   ├── utils/                  # Utilities
│   │   └── logger.ts
│   ├── app.ts
│   └── server.ts
├── tests/
│   ├── queues/
│   └── workers/
├── docker-compose.yml
├── Dockerfile
├── package.json
└── tsconfig.json
```

## Getting Started

```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start Redis with Docker
docker-compose up -d redis

# Run in development (API + Workers)
npm run dev

# Run API only
npm run dev:api

# Run workers only
npm run dev:workers

# Access dashboard
# http://localhost:3000/admin/queues
```

## API Endpoints

### Email Queue
```
POST /api/emails/send
  Body: { "to": "email@example.com", "subject": "Test", "body": "Hello" }

POST /api/emails/send-bulk
  Body: { "emails": [...], "template": "welcome" }
```

### Notifications
```
POST /api/notifications/push
  Body: { "userId": "123", "title": "Alert", "message": "New update" }

POST /api/notifications/schedule
  Body: { "userId": "123", "message": "...", "sendAt": "2024-01-15T10:00:00Z" }
```

### Reports
```
POST /api/reports/generate
  Body: { "type": "sales", "period": "monthly", "format": "pdf" }

GET /api/reports/:id/status
```

### Image Processing
```
POST /api/images/process
  Body: { "imageUrl": "...", "operations": ["resize", "compress"] }
```

### Health & Monitoring
```
GET /health
GET /admin/queues      # Bull Board Dashboard
```

## Dashboard

Access `http://localhost:3000/admin/queues` to view:
- Jobs in queue (waiting)
- Active jobs
- Completed jobs
- Failed jobs
- Processing metrics

## Queue Configuration

Each queue can be configured with:

```typescript
{
  defaultJobOptions: {
    attempts: 3,                    // Retry attempts
    backoff: {
      type: 'exponential',          // Backoff type
      delay: 1000,                  // Initial delay
    },
    removeOnComplete: {
      age: 3600,                    // Remove after 1h
      count: 1000,                  // Keep last 1000
    },
    removeOnFail: {
      age: 86400,                   // Remove failed after 24h
    },
  },
}
```

## Testing

```bash
# Run all tests
npm test

# Tests with watch
npm run test:watch

# Coverage
npm run test:coverage
```

## Scaling Workers

Workers can be scaled horizontally:

```bash
# Run multiple instances
npm run worker -- --concurrency=5

# Or via Docker
docker-compose up --scale worker=3
```

## License

MIT
