# Addis Eats API — Day 70 Integration

A NestJS and TypeScript API for restaurants, dishes, orders, authentication, image uploads, live order updates, notifications, background jobs, support triage, and API testing.

This repository is the integrated coursework project. It uses in-memory business repositories for the demo data, local image/mail storage, Redis for background jobs, and a fake AI provider by default.

## Requirements

- Node.js 20 or newer
- npm
- Docker Desktop (recommended for local Redis), or a Redis server
- Git

## Clean-clone setup

```bash
git clone <your-day-70-repository-url>
cd addis-eats-api
npm install
```

Create your private environment file.

PowerShell:

```powershell
Copy-Item .env.example .env
```

Git Bash:

```bash
cp .env.example .env
```

The committed `.env.example` contains safe local-development values. Change `JWT_SECRET` and `SEED_PASSWORD` before using this outside a local coursework environment. Never commit `.env`.

Start Redis:

```bash
docker compose -f docker-compose.redis.yml up -d
```

Build and start the API:

```bash
npm run build
npm run start:dev
```

The API listens at `http://localhost:3000`, uses the `/api/v1` prefix, and serves Swagger at `http://localhost:3000/docs`.

## Demo accounts

The idempotent bootstrap seed creates these five local accounts: two customers and one account for each of the four roles.

| Role | Email | Password |
|---|---|---|
| CUSTOMER | `customer.one@example.test` | Value of `SEED_PASSWORD` |
| CUSTOMER | `customer.two@example.test` | Value of `SEED_PASSWORD` |
| STAFF | Value of `STAFF_EMAIL` | Value of `STAFF_PASSWORD` |
| ADMIN | `admin@example.test` | Value of `SEED_PASSWORD` |
| RESTAURANT | `restaurant@example.test` | Value of `SEED_PASSWORD` |

The sample credentials in `.env.example` are local-only. Change them before sharing a running environment.

The seed includes one order in each status: Pending, Confirmed, Preparing, Ready, Delivered, and Cancelled. It is safe to start the application repeatedly: seeded users are upserted by stable IDs/email and seeded orders are added only when their IDs are absent.

## Main modules

| Module | Responsibility |
|---|---|
| Config | Loads and validates all environment configuration |
| Logging | Structured Pino application and request logging |
| Auth | JWT authentication, refresh, user repository and role guards |
| Restaurants | Restaurant endpoints and repository |
| Dishes | Dish endpoints and repository |
| Images / Storage | Image validation, processing and local storage |
| Orders | Order lifecycle, policy, repository and WebSocket gateway |
| Notifications | Confirmation message composition and local mail adapter |
| Notifications Queue | BullMQ queue and Redis connection |
| Notifications Worker | Queue processing and scheduled sweep |
| Support | Asynchronous support triage and AI provider abstraction |
| Diagnostics | Event-loop and worker-thread diagnostics |
| Security Probe | Development-only expired-token test endpoint |

See [`docs/INVENTORY.md`](docs/INVENTORY.md) for the full file inventory and [`docs/AUDIT.md`](docs/AUDIT.md) for the twelve-row integration audit.

## Run tests

```bash
npm test -- --runInBand
npm run test:e2e -- --runInBand
npm run build
```

## Newman / Postman

Create your private local Postman environment from the example:

```bash
cp postman/environments/Local.postman_environment.example.json postman/environments/Local.postman_environment.json
```

Set `baseUrl`, `staffEmail`, and `staffPassword` in that private file. These credentials must match `.env`.

With Redis and the API running in separate terminals:

```bash
npm run postman:run:local
```

The HTML report is written to `reports/day70-local.html`. The `reports/` folder and private Postman environment files are gitignored.

To regenerate the OpenAPI-based collection after changing endpoints:

```bash
npm run postman:generate
```

## Seed idempotency check

Start the application, stop it, and start it again. The bootstrap seed should complete both times without duplicate accounts or duplicate seeded orders. The seed is deliberately idempotent for this in-memory coursework implementation; business data itself is not durable across restarts.

## Configuration policy

All environment access is centralized in `src/config/configuration.ts`. That module loads `.env`, validates required values and exports the frozen `appConfig`. No other source file reads environment variables directly.

## Architecture and audit documents

- [`docs/INVENTORY.md`](docs/INVENTORY.md) — module/file responsibilities and dependencies.
- [`docs/AUDIT.md`](docs/AUDIT.md) — before/after counts for twelve integration checks.
- [`GAPS.md`](GAPS.md) — five known limitations with reasons.
- [`docs/module-graph/README.md`](docs/module-graph/README.md) — guide for the required hand-drawn module graph photograph.

## Known limitations

See [`GAPS.md`](GAPS.md). In particular, in-memory repositories reset business data when the process restarts; Redis is required for queue processing; and the console mailer is a local preview adapter rather than a production email provider.
