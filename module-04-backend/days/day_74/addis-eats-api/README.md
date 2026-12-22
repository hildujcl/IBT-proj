# Addis Eats Capstone – Day 74

## Project Overview

Addis Eats is a backend API developed using NestJS and TypeScript. It provides restaurant management, dish management, customer authentication, order processing, real-time updates, notifications, and support triage.

This repository contains the cumulative capstone implementation from Day 71 through Day 74.

## Technologies

- NestJS 12
- TypeScript
- Node.js 20+
- JWT Authentication
- WebSockets and Socket.IO
- Redis and BullMQ
- PostgreSQL-style relational data modelling documentation
- Jest and Supertest
- Swagger / OpenAPI
- Postman

## Main Features

1. User registration, login, JWT authentication, and role-based authorization.
2. Restaurant and dish management.
3. Order creation and lifecycle transitions.
4. Pagination and standardized API responses.
5. Image upload validation and processing.
6. Real-time order updates through WebSockets.
7. Background notification processing using BullMQ.
8. AI-based support triage with a fake provider for local testing.
9. Application logging, security controls, and diagnostics.
10. API documentation and automated tests.

## Installation

**Requirements:** Node.js 20+, npm, Git, and a Redis-compatible service such as Memurai.

Clone the repository and enter the project directory:

```bash
git clone <repository-url>
cd Addis-Eats-Day-74
```

Install dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

Configure the local environment variables and start your Redis-compatible service.

## Running the Application

```bash
npm run start:dev
```

API base URL:

```text
http://localhost:3000/api/v1
```

Swagger documentation:

```text
http://localhost:3000/docs
```

## Testing and Verification

Run the following commands:

```bash
npm run lint
npm run build
npm test -- --runInBand
```

For the cumulative final check:

```bash
bash scripts/final-check.sh
```

## Postman Testing

Import the following files into Postman:

- `postman/Addis-Eats-Capstone.postman_collection.json`
- `postman/Addis-Eats-Capstone-Local.postman_environment.example.json`

Select the environment:

**Addis Eats Capstone — Local**

Configure the required environment variables before executing requests.

## Project Documentation

| File                | Description                          |
| ------------------- | ------------------------------------ |
| `DESIGN.md`         | Architecture and design decisions    |
| `GAPS.md`           | Known limitations and remaining work |
| `SECURITY.md`       | Security measures and verification   |
| `demo.md`           | Day 74 demonstration checklist       |
| `docs/INVENTORY.md` | Project module inventory             |
| `docs/AUDIT.md`     | Integration audit                    |
| `openapi.json`      | API specification                    |

## Important Notes

The final verification script checks linting, compilation, and unit tests. Redis delivery, WebSocket authorization, Postman execution, and the complete demonstration must be verified separately.

Some repositories use in-memory business data, so business records are not persistent across application restarts.

## Day 74 Objective

Complete the final checks, verify the documentation, review the demonstration workflow, and prepare the cumulative capstone for submission.

**Project:** Addis Eats Capstone  
**Development:** Day 71–74  
**Status:** Final verification pending.
