# Day 61 — Replace the API Key

## Added

- `src/users/`: user type and repository interface/adapter.
- `src/auth/`: registration, login, refresh rotation, JWT strategy, and guard.
- `src/common/decorators/public.decorator.ts`: explicit public-route escape hatch.
- Global `JwtAuthGuard` registration in `src/app.module.ts`.
- Bearer authentication in Swagger and recursive secret redaction in request logs.

## Check

1. Configure `.env` from `.env.example` with two independent JWT secrets (32+ characters) and `AUTH_FLOW_PASSWORD` (12+ characters).
2. Run `npm install` and `npm run build`.
3. Start the server with `npm run start:dev`.
4. In another terminal run `bash ./auth-flow.sh`.
5. Confirm `/restaurants` works without a token and `/orders` returns 401 without a token.
6. Search the source for remnants of the previous API-key guard/configuration before committing.

## Branch

`day-61`
