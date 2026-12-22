# Day 63 – Security Hardening & Authentication

## Addis Eats API

### Overview

Day 63 focuses on improving the security of the Addis Eats API. Building on the logging, API documentation, and common infrastructure from previous days, this implementation adds authentication, authorization, and additional API security protections.

## Features

### 1. JWT Authentication

- User registration and login.
- Password hashing with `bcryptjs`.
- JWT access tokens and refresh tokens.
- Access token verification.
- Refresh token rotation.
- In-memory user repository.

### 2. Authorization

- Role-based access control.
- `RolesGuard` checks user permissions.
- `@Roles()` decorator defines required roles.
- `@CurrentUser()` decorator retrieves the authenticated user.
- `@Public()` decorator marks routes that do not require authentication.

### 3. API Key Protection

- `ApiKeyGuard` validates API keys.
- Missing API key returns `401 Unauthorized`.
- Invalid API key returns `403 Forbidden`.
- API key is loaded from environment configuration.

### 4. Security Improvements

- Helmet security headers.
- Removal of the `X-Powered-By` header.
- Restricted CORS configuration.
- Global and endpoint-specific rate limiting.
- Request body size limits.
- Strict request-body validation.
- Protection against unexpected fields.
- Consistent exception responses.
- Request ID included in error responses.

## Technologies Used

- Node.js
- NestJS
- TypeScript
- JWT (`@nestjs/jwt`)
- bcryptjs
- Pino Logger
- Swagger
- Helmet
- In-memory repositories

## Project Structure

```text
src/
├── auth/
│   ├── dto/
│   │   ├── register.dto.ts
│   │   ├── login.dto.ts
│   │   └── refresh-token.dto.ts
│   ├── guards/
│   │   └── jwt-auth.guard.ts
│   ├── auth.controller.ts
│   ├── auth.module.ts
│   ├── auth.service.ts
│   ├── auth.types.ts
│   └── users.repository.ts
│
├── common/
│   ├── decorators/
│   │   ├── current-user.decorator.ts
│   │   ├── public.decorator.ts
│   │   └── roles.decorator.ts
│   ├── guards/
│   │   ├── roles.guard.ts
│   │   └── api-key.guard.ts
│   ├── filters/
│   ├── middleware/
│   └── logging/
│
├── restaurants/
├── dishes/
├── order/
├── app.module.ts
└── main.ts
```

## Installation

Install the required packages:

```bash
npm install @nestjs/jwt bcryptjs
```

Install the additional security and rate-limiting packages if they are not already present:

```bash
npm install helmet @nestjs/throttler
```

## Environment Configuration

Create a `.env` file in the project root:

```env
PORT=3000

JWT_SECRET=7fA9cD2mK8vQ4xP1nR6wZ3yH5bT9jL0sE2uG7iM4oC8pV1aN6dF3kR9xB5qW2zY

API_KEY=K8vR2xN9pL4wQ7mD6zF1aB5cT3yH0jS8uE6gM9qW2nX4pC7v

LOG_LEVEL=info
```

Do not commit `.env` or expose secret values in public repositories.

## Running the Project

Start the development server:

```bash
npm run start:dev
```

Build the project:

```bash
npm run build
```

## API Documentation

Swagger documentation is available at:

```text
http://localhost:3000/docs
```

The API uses the global prefix:

```text
/api/v1
```

## Authentication Endpoints

| Method | Endpoint | Description |

| POST | `/api/v1/auth/register` | Register a customer |
| POST | `/api/v1/auth/login` | Authenticate a user |
| POST | `/api/v1/auth/refresh` | Refresh JWT tokens |

### Authentication

Protected endpoints require a Bearer access token:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### API Key

Endpoints protected by `ApiKeyGuard` require:

```http
x-api-key: YOUR_API_KEY
```

## Important Notes

- User accounts and refresh-token state are stored in memory.
- Data is reset when the application restarts.
- Registration assigns the `CUSTOMER` role automatically.
- Clients cannot assign themselves administrative roles.
- JWT secrets and API keys must be kept private.
- Authentication and authorization guards must be applied to the appropriate routes.

## Day 63 Learning Outcomes

By completing this work, I practiced:

- Implementing JWT authentication.
- Hashing passwords securely.
- Protecting API routes.
- Implementing role-based authorization.
- Validating API keys.
- Applying security headers and CORS restrictions.
- Configuring rate limiting.
- Strengthening request validation.
- Testing API security behavior.

## Project Status

This project builds on the previous Addis Eats API modules and continues to use NestJS, TypeScript, and in-memory repositories.

---

## Day 64 – Images for Addis Eats

### Install the image-processing dependency

```bash
npm install sharp@0.34.1
```

### Upload endpoints

Both upload routes require a JWT access token in `Authorization: Bearer <accessToken>` and a multipart form field named `file`.

| Method | Endpoint                        | Purpose                              |
| ------ | ------------------------------- | ------------------------------------ |
| POST   | `/api/v1/restaurants/:id/image` | Upload or replace a restaurant image |
| POST   | `/api/v1/dishes/:id/image`      | Upload or replace a dish image       |

The maximum upload size is 2 MB. JPEG, PNG, and WebP content is checked against its file signature; the supplied filename is never used for storage. Sharp creates a 1200×800 WebP image and a 320×240 WebP thumbnail. The generated storage keys are saved as `imageKey` and `thumbnailKey` on the relevant record. Sharp re-encodes the images without copying EXIF metadata.

Files are written under `./uploads`, which is excluded from Git. The local storage adapter validates resolved paths before writing or deleting files. If persisting the new keys fails, the newly written variants are removed; after a successful replacement, the previous variants are deleted.

### Test the nine upload cases

Start the API, then run:

```bash
bash test/upload-matrix.sh
```

The script registers a temporary customer account and checks authentication, valid restaurant and dish uploads, missing records, the 2 MB limit, a renamed PHP file, MIME mismatch, replacement, and a missing multipart file field.

The API's global prefix remains `/api/v1`.

## Day 65 – Order confirmation notifications

Day 65 adds a mailer abstraction, a local console mailer that writes HTML and plain-text previews under `tmp/mail`, and idempotent order-confirmation composition. See [`docs/api-documentation.md`](docs/api-documentation.md) and [`docs/day-65-test-report.md`](docs/day-65-test-report.md). Import [`postman/day_65.postman_collection.json`](postman/day_65.postman_collection.json) into Postman.


## Day 69 — The Addis Eats Collection

After starting Redis and the API, copy `postman/environments/Local.postman_environment.example.json` to the gitignored `Local.postman_environment.json`, fill in the local staff login, and run `npm run postman:generate && npm run postman:run:local` to generate the OpenAPI-based collection and Newman HTML report.

See `docs/day-69-collection.md` and `postman/README.md` for the colleague setup steps.
