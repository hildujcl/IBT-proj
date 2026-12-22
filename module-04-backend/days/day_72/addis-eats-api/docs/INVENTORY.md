# Day 70 — Module and file inventory

This inventory records the modules that participate in the integrated application. `AppModule` is the composition root; the other rows describe modules it imports directly or indirectly.

| Module | Main files | Responsibility | Main dependencies |
|---|---|---|---|
| `ConfigModule` | `src/config/config.module.ts`, `src/config/configuration.ts` | Loads `.env`, validates configuration once, exports frozen `appConfig`. | `dotenv` |
| `LoggingModule` | `src/common/logging/logging.module.ts`, `logging.config.ts`, `pino-logger.service.ts`, `request-context.ts` | Structured application/request logs and redaction. | Config |
| `AuthModule` | `src/auth/auth.module.ts`, `auth.controller.ts`, `auth.service.ts`, `users.repository.ts`, `auth.types.ts`, `guards/` | Registration, login, refresh, JWT verification, role authorization and seeded user repository. | Config, JWT, bcrypt |
| `RestaurantsModule` | `src/restaurants/` | Restaurant endpoints, service, repository and starter data. | Auth, Images |
| `ImagesModule` | `src/images/images.module.ts`, `image-upload.service.ts` | Validates and transforms uploaded images. | Storage |
| `StorageModule` | `src/images/storage/storage.module.ts`, `storage.service.ts` | Local file-storage adapter and storage token. | Node filesystem |
| `DishesModule` | `src/dishes/` | Dish endpoints, service, repository and starter data. | Restaurants, Auth, Images |
| `NotificationsModule` | `src/notifications/` | Notification templates, notification service and mailer abstraction. | Config, mailer adapter |
| `NotificationsQueueModule` | `src/notifications-queue/notifications-queue.module.ts` | Shared BullMQ queue and Redis connection. | Config, Redis |
| `OrderModule` | `src/order/` | Order lifecycle, repository, policy, HTTP controller and authenticated WebSocket gateway. | Auth, Restaurants, Dishes, Notifications, Queue, Events |
| `SupportModule` | `src/support/` | Support-message intake, async triage and fake/optional AI provider. | Config, prompt file |
| `NotificationsWorkerModule` | `src/notifications-queue/notifications-worker.module.ts`, `notifications.processor.ts`, `notifications.scheduler.ts` | Processes queued notifications and scheduled orphan sweeps. | Queue, Notifications, Order, Support, Restaurants |
| `DiagnosticsModule` | `src/diagnostics/` | Event-loop lag and worker-thread diagnostic endpoints. | Nest lifecycle |
| `SecurityProbeModule` | `src/security-probe/` | Development-only expired-token fixture for security tests. | Auth / JWT |
| `AppModule` | `src/app.module.ts`, `src/app.controller.ts`, `src/app.service.ts`, `src/seed/demo-seed.service.ts` | Composition root, global policies and idempotent local demo seed. | All application modules |

## Provider composition order

`AppModule` is intentionally grouped in this order:

1. Configuration, event emitter, scheduler and throttling infrastructure.
2. Logging and queue infrastructure.
3. Authentication and business-domain modules.
4. Background workers and diagnostics.
5. Application controller/services, deterministic seed, then the global throttler guard.

`UsersModule` was removed because it was an empty, unused shell; user persistence for this coursework remains in `AuthModule`'s `UsersRepository`.
