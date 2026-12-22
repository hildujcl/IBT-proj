# Day 68 — Close the Three Ends

## Queue and retry policy

- Redis + BullMQ persist `notifications` jobs. Start Redis before the API.
- Order confirmations are queued by `OrderService`; support triage is queued by `TriageService`.
- Every job has a deterministic `jobId`, five attempts, and exponential backoff beginning at one second.
- The worker uses a Redis idempotency key for order confirmations. The existing console mailer also writes to a filename derived from the same idempotency key, so replay updates the same preview files instead of creating duplicates.
- Completed and failed jobs are logged with IDs, names and attempts.
- The weekly scheduler uses `Africa/Addis_Ababa` and a date-based `sweep-orphans-YYYY-MM-DD` ID. It enqueues candidate confirmation jobs; it does not send email inline.
- `app.enableShutdownHooks()` is enabled. BullMQ recovers stalled jobs after a worker process exits and its lock expires.

## Redis and run

```bash
docker compose -f docker-compose.redis.yml up -d
npm install
npm run build
npm run start:dev
```

Without Docker, install Redis 7 locally and make it available at `127.0.0.1:6379`.

## Event-loop demonstration

Open these endpoints while watching the structured logs:

- `GET /api/v1/system/lag-test/blocking` — blocks the event loop briefly; the next 10-second lag sample should spike.
- `GET /api/v1/system/lag-test/worker` — runs equivalent CPU work in a worker thread; the event loop should remain responsive.

## Queue checks

1. Create an order. The API returns without waiting for email; the worker writes the preview under `tmp/mail`.
2. Inspect BullMQ attempts by temporarily making the mailer throw. It retries up to five times with exponential backoff.
3. Stop the API worker during a backoff period, restart it, and confirm the persisted job is processed after Redis reconnects.
4. Enqueue the same `order-confirmation-{id}` job twice. BullMQ job IDs and the Redis idempotency mark prevent a second send; the console mailer uses one deterministic output filename.
5. Trigger `sweep-orphans` from the queue dashboard/Redis test or invoke `NotificationsScheduler.enqueueWeeklyOrphanSweep()` in a test. Confirm it only adds confirmation jobs.
6. Observe `Queue job completed` and `Queue job failed` logs.

## Scope note

The coursework's existing order and support-message repositories are in-memory. BullMQ preserves queued job payloads across restarts, but in-memory API records are not a substitute for a durable database. The worker queue guarantees durable work scheduling; production deployment should persist business records in a database as a separate step.
