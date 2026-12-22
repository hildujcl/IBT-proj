# DESIGN.md — Addis Eats API
**Design baseline:** Day 70 implementation, reviewed for Day 71  
**Status:** Draft for peer review. This document describes the uploaded Day 70 source archive; confirm it against the live `day-71` branch before submission.

## 1. Purpose and scope

Addis Eats is a NestJS HTTP and WebSocket API for browsing restaurants and dishes, registering and authenticating users, creating and tracking food orders, accepting support messages for asynchronous triage, and sending order notifications through a background queue. It uses role-aware JWT identity, validated application configuration, in-memory business repositories, local image storage, a Redis-backed BullMQ queue, and a console mailer for local coursework runs. Prices are represented in Ethiopian santim.

Deliberately out of scope: production database persistence and migrations, real customer email delivery, a production AI classifier by default, shared/object image storage, highly available Redis, production queue monitoring/alerting, and a full customer-facing frontend. These are known limitations, not completed features; see `GAPS.md`.

## 2. Data design and invariants

### Entity relationship model

```mermaid
erDiagram
  USER ||--o{ ORDER : owns
  RESTAURANT ||--o{ DISH : offers
  RESTAURANT ||--o{ ORDER : receives
  ORDER ||--|{ ORDER_LINE : contains
  USER ||--o{ SUPPORT_MESSAGE : submits

  USER {
    string id PK
    string name
    string email UK
    string passwordHash
    string role
    int restaurantId FK_optional
  }
  RESTAURANT {
    int id PK
    string name
    string address
    boolean isActive
    string imageKey
    string thumbnailKey
  }
  DISH {
    int id PK
    int restaurantId FK
    string name
    int priceSantim
  }
  ORDER {
    int id PK
    string ownerId FK
    int restaurantId FK
    string status
    int totalSantim
    int deliveryFeeSantim
    int grandTotalSantim
  }
  ORDER_LINE {
    int dishId FK
    string dishNameSnapshot
    int unitPriceSantimSnapshot
    int quantity
    int lineTotalSantim
  }
  SUPPORT_MESSAGE {
    int id PK
    string message
    string state
    string createdAt
  }
```

The six conceptual entities are User, Restaurant, Dish, Order, OrderLine, and SupportMessage. OrderLine is embedded in an Order record; SupportMessage is held by the triage repository. These are in-memory records, not relational database tables. The support record currently has no persisted `userId`; the User-to-SupportMessage relationship above is a domain intention, not an implemented foreign key. Image variants are stored as keys on Restaurant and Dish rather than as a separate entity.

### Invariants and enforcement points

| Invariant | Enforcement point |
|---|---|
| JWT secret must be present and at least 32 characters. | `src/config/configuration.ts` |
| Environment, numeric ports, AI provider, staff email, and seed password are validated centrally. | `src/config/configuration.ts` |
| Registration/login/refresh payloads are validated before service calls. | `src/auth/dto/*.dto.ts`; `src/auth/auth.controller.ts` |
| Stored passwords are hashed; token signing uses validated configuration. | `src/auth/auth.service.ts`; `src/auth/auth.module.ts` |
| A dish must reference an existing restaurant. | `src/dishes/dishes.service.ts` |
| An order must reference an active restaurant and dishes belonging to that restaurant. | `src/order/order.service.ts` |
| Order line prices and totals are calculated from stored dish prices; delivery fee is calculated from area. | `src/order/order.service.ts` |
| New orders begin in `Pending`; only allowed status transitions are accepted. | `src/order/order.service.ts`; `src/order/dto/update-status.dto.ts` |
| Customers may access their own orders; STAFF/ADMIN and the matching RESTAURANT account have broader policy access. | `src/order/order.policy.ts` |
| Public order responses omit owner details. | `src/order/order.controller.ts` |
| Image uploads are limited to 2 MB and checked against JPEG/PNG/WebP signatures; generated names are UUID-based. | `src/images/image-upload.service.ts`; restaurant/dish controllers |
| Request bodies are limited to 1 MB; security headers, CORS, request IDs, redaction and normalized exceptions are configured centrally. | `src/main.ts`; `src/common/filters/all-exceptions.filter.ts` |
| Support triage accepts only validated result categories and falls back safely on invalid/provider-failure output. | `src/support/triage/triage-result.dto.ts`; `src/support/triage/triage.service.ts` |
| Demo seed uses stable user identities and avoids inserting an already-seeded order ID. | `src/seed/demo-seed.service.ts`; `src/auth/users.repository.ts` |

### Order status machine

| Current status | Allowed next status |
|---|---|
| Pending | Confirmed |
| Pending | Cancelled |
| Confirmed | Preparing |
| Confirmed | Cancelled |
| Preparing | Ready |
| Ready | Delivered |

There are exactly six implemented transitions. `Delivered` and `Cancelled` are terminal. The transition map is in `src/order/order.service.ts`; invalid transitions return conflict.

## 3. HTTP API route inventory

Base prefix: `/api/v1`. The route inventory below is extracted from the controllers in the Day 70 archive. “Auth” identifies explicit route-level JWT protection; global throttling and the global exception filter also apply. The archive does **not** contain `api-standard.md`, so this table cannot yet be certified against that standard. Compare method, path, success status, `Location` behavior and error envelope with the class copy before submission.

| Method | Full path | Purpose | Success | Auth / notable errors |
|---|---|---|---|---|
| GET | `/api/v1/` | Welcome message | 200 | Public |
| POST | `/api/v1/auth/register` | Register customer | 201 | Throttled; validation/conflict errors |
| POST | `/api/v1/auth/login` | Login and issue tokens | 200 | Throttled; generic auth failure |
| POST | `/api/v1/auth/refresh` | Rotate tokens | 200 | Throttled; invalid refresh token |
| GET | `/api/v1/restaurants/open` | List open restaurants | 200 | Public |
| GET | `/api/v1/restaurants` | List restaurants | 200 | Public |
| GET | `/api/v1/restaurants/:id` | Get restaurant | 200 | 400 invalid ID; 404 missing |
| POST | `/api/v1/restaurants` | Create restaurant | 201 | `Location` header |
| POST | `/api/v1/restaurants/:id/image` | Upload/replace restaurant image | 200 | JWT; 404, 413, 422 |
| DELETE | `/api/v1/restaurants/:id` | Delete restaurant | 204 | 400 invalid ID |
| GET | `/api/v1/dishes` | List dishes; optional `restaurantId` filter | 200 | 400 invalid filter |
| GET | `/api/v1/dishes/:id` | Get dish | 200 | 400 invalid ID; 404 missing |
| POST | `/api/v1/dishes` | Create dish | 201 | `Location`; 400/422 |
| POST | `/api/v1/dishes/:id/image` | Upload/replace dish image | 200 | JWT; 404, 413, 422 |
| DELETE | `/api/v1/dishes/:id` | Delete dish | 204 | 400 invalid ID |
| GET | `/api/v1/restaurants/:id/dishes` | List restaurant dishes | 200 | 400 invalid ID; service-level missing behavior |
| GET | `/api/v1/orders` | List orders with filtering/pagination | 200 | Query validation |
| GET | `/api/v1/orders/pending` | List pending orders | 200 | Query validation |
| GET | `/api/v1/orders/health-check` | Order controller health response | 200 | Throttle skipped |
| GET | `/api/v1/orders/:id` | Get order | 200 | 400 invalid ID; 404 missing |
| DELETE | `/api/v1/orders/:id` | Delete order | 204 | Repeated delete is intentionally successful |
| POST | `/api/v1/orders` | Create authenticated order | 201 | JWT; `Location`; 400/401/404/409/422 |
| PATCH | `/api/v1/orders/:id/status` | Change order status | 200 | 400/404/409 |
| POST | `/api/v1/support-messages` | Accept and enqueue support message | 201 | Validated body; queue dependency |
| GET | `/api/v1/support-messages/:id` | Read triage state/result | 200 | 404 missing |
| GET | `/api/v1/system/lag-test/blocking` | Demonstrate event-loop blocking | 200 | Diagnostics endpoint |
| GET | `/api/v1/system/lag-test/worker` | Demonstrate worker-thread task | 200 | Diagnostics endpoint |
| GET | `/api/v1/system/security/expired-token` | Issue expired token for development tests | 200 | Returns 404 in production |

WebSocket interface (not an HTTP route): Socket.IO namespace `/orders`; clients authenticate with an access JWT, send `watchOrder` with an order ID, and receive `order.status.changed` for an authorized watched order.

## 4. Architecture

### Four-layer view

```mermaid
flowchart TB
  A["Transport layer<br/>HTTP controllers · DTO validation · Socket.IO gateway"]
  B["Application layer<br/>Auth · restaurant/dish/order services · support triage"]
  C["Domain and policy layer<br/>Order status rules · ownership policy · totals · interfaces"]
  D["Infrastructure layer<br/>In-memory repositories · local image storage · BullMQ/Redis · console mailer · AI adapters"]
  A --> B --> C --> D
```

### Day 70 module graph (actual imports)

```mermaid
flowchart TB
  APP["AppModule"]
  CFG["ConfigModule (global)"]
  LOG["LoggingModule (global)"]
  QUEUE["NotificationsQueueModule (global BullMQ/Redis)"]
  AUTH["AuthModule"]
  REST["RestaurantsModule"]
  DISH["DishesModule"]
  ORDER["OrderModule"]
  SUPPORT["SupportModule"]
  NOTIFY["NotificationsModule"]
  WORKER["NotificationsWorkerModule"]
  IMG["ImagesModule / StorageModule"]
  DIAG["DiagnosticsModule"]
  SEC["SecurityProbeModule"]
  APP --> CFG
  APP --> LOG
  APP --> QUEUE
  APP --> AUTH
  APP --> REST
  APP --> DISH
  APP --> ORDER
  APP --> SUPPORT
  APP --> WORKER
  APP --> DIAG
  APP --> SEC
  REST --> AUTH
  REST --> IMG
  DISH --> REST
  DISH --> AUTH
  DISH --> IMG
  ORDER --> REST
  ORDER --> DISH
  ORDER --> AUTH
  ORDER --> NOTIFY
  WORKER --> NOTIFY
  WORKER --> ORDER
  WORKER --> SUPPORT
  WORKER --> REST
```

`EventEmitterModule` and `ScheduleModule` are also initialized in `AppModule`. `NotificationsQueueModule` is global and supplies BullMQ plus the ioredis client. The module names and arrows above follow `src/app.module.ts` and the module declarations; this is not the earlier proposed `UsersModule`/`CommonModule` architecture.

## 5. Cross-cutting concerns

1. **Configuration:** validated once in `src/config/configuration.ts`; application code should consume the exported configuration rather than read environment variables independently.
2. **Authentication and authorization:** JWT access tokens identify callers; `OrderPolicy` enforces order visibility; WebSocket connections also verify access tokens.
3. **Validation and errors:** manual DTO validators reject malformed input; `AllExceptionsFilter` normalizes HTTP errors.
4. **Security:** Helmet, explicit HTTP/WebSocket CORS origins, throttling, request-size limits and image-size/type checks are applied at the transport boundary.
5. **Observability:** Pino structured request logs, request IDs and redaction are configured in `src/main.ts` and `src/common/logging/`.
6. **Asynchronous work:** BullMQ queues order confirmations and support triage; retries use exponential backoff and stable job IDs.
7. **File handling:** `ImageUploadService` detects content signatures, transforms images with Sharp, writes original/thumbnail variants and cleans up newly written files if persistence fails.
8. **Operational lifecycle:** shutdown hooks are enabled; scheduled notification maintenance and diagnostics/worker-thread examples are registered as separate modules.

## 6. Decision records

The uploaded archive contains no existing decision-record files. The following five records are therefore **reconstructed from the implementation for review**, not claimed to be verbatim historical records. Move them into the project's established ADR format if one exists.

| # | Decision | Reason | Consequence |
|---|---|---|---|
| 1 | Use NestJS modules to separate authentication, restaurants, dishes, orders, support and infrastructure. | Keeps controllers/services and providers grouped by capability. | Cross-module dependencies must be explicit in module imports/exports; the graph needs maintenance. |
| 2 | Use repository interfaces with in-memory implementations for coursework business data. | Keeps the exercise runnable without a database setup. | Data resets on restart; production requires persistent adapters and migrations. |
| 3 | Use JWT access tokens and role/ownership policy checks. | Supports customer, staff, admin and restaurant-account workflows. | Token secrets, expiry and policy tests are security-critical; role checks must stay consistent across HTTP and WebSocket. |
| 4 | Use BullMQ/Redis for order confirmations and support triage. | Keeps slow work outside the request path and demonstrates retries. | Redis becomes a runtime dependency; job idempotency, failure visibility and worker lifecycle require operational care. |
| 5 | Use local image storage and a console mailer behind service abstractions. | Enables local testing without production credentials or cloud services. | Local files and mail previews are not production delivery; deployment needs durable object storage and a real mail provider. |
| 6 | **Day 71 reflection:** If starting again, define persistence and domain contracts before implementing the feature modules, then keep the in-memory adapters as test implementations. | The current in-memory repositories make the coursework easy to run but couple the integrated demo to process lifetime and make relationships only conceptual. | This would require an early repository contract/migration plan and more setup, but would reduce the later replacement work and make seed/restart behavior closer to production. |

## 7. Consolidated prioritised divergences and Day 72–74 plan

This is the single prioritised gap list for the project. It consolidates the five entries from `GAPS.md` with the documentation and model discrepancies identified during the Day 71 design review. Priorities are ordered by what a reviewer is most likely to notice when checking whether the design is complete, accurate and reproducible. The list records gaps; it does not claim that planned work is already implemented.

| Priority | Divergence / gap | Evidence or impact | Planned day |
|---|---|---|---|
| 1 | The required API standard is not present in the uploaded project archive, and the original ADR records are also absent. | The route inventory can be checked against source code, but not certified against the class `api-standard.md`. Section 6 contains five reconstructed decision summaries, not original historical ADRs. Obtain the canonical standard and any original ADRs, then reconcile the documentation. | Day 72 |
| 2 | The support-message data model does not record the submitting user's identity. | `src/support/triage/triage.repository.ts` stores the message, state and timestamp, but no `userId`. The User-to-SupportMessage relationship in the ER diagram is therefore conceptual, not enforced. Decide whether support is intentionally anonymous or should be linked to an authenticated user. | Day 72 |
| 3 | Business repositories are in memory. | The user, restaurant, dish, order and support repositories hold process-local data. State is lost when the API process restarts, and there are no durable relational constraints or migrations. | Day 72 |
| 4 | The default AI provider is a fake classifier. | The fake provider supports deterministic local coursework tests, but it does not provide real model classification by default. | Day 73 |
| 5 | Email delivery uses a console mailer. | `ConsoleMailerService` creates local previews; it does not deliver order confirmations to customers. | Day 73 |
| 6 | Image files use local disk storage. | `LocalStorageService` stores files on the application machine, so files are not shared across multiple instances and require a deployment storage strategy. | Day 74 |
| 7 | Redis is configured as a single service dependency without a production availability/operations design. | BullMQ and the worker use the configured Redis host and port. The coursework setup does not establish high availability, managed monitoring or production alerting. | Day 74 |

`GAPS.md` is retained as a short pointer to this table so that there is one authoritative prioritised list rather than two lists that can drift apart.

### Review checks before submission

- [ ] Compare all 28 HTTP routes above with the actual running application and `api-standard.md`.
- [ ] Confirm every invariant points to the current enforcement file; flag any that has moved.
- [ ] Confirm the status table has exactly six transitions.
- [ ] Confirm five accepted decision records each state a consequence; retain the sixth reflection record.
- [ ] Keep the consolidated priority order in Section 7 aligned with the latest source review and class schedule.
- [ ] Ask a classmate to review this document; record their three unanswered questions and verify whether this design answers them.
- [ ] Keep the final rendered document under five pages.
