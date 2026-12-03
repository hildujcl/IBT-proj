# Addis Eats API — Day 61: Replace the API Key

This is the Day 61 branch snapshot based on the supplied Day 60 project. Existing restaurants, dishes, orders, manual DTO validation, structured Pino logging, request IDs, and `/api/v1` are retained.

## 1. Install dependencies

```bash
npm install
npm install @nestjs/jwt @nestjs/passport passport passport-jwt argon2
npm install -D @types/passport-jwt
```

## 2. Configure environment

```bash
cp .env.example .env
```

Generate two independent secrets by running this command twice:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Put one value in `JWT_ACCESS_SECRET` and the other in `JWT_REFRESH_SECRET`. Both must be at least 32 characters. Set `AUTH_FLOW_PASSWORD` to a local test password of at least 12 characters. Do not commit `.env`.

## 3. Run

```bash
npm run start:dev
```

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/docs`

## 4. Authentication routes

| Method | Endpoint | Authentication |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| POST | `/auth/refresh` | Public, refresh token in body |
| GET | `/auth/me` | Bearer access token |

Registration creates a customer account. Use the returned access token with `Authorization: Bearer YOUR_ACCESS_TOKEN`. Never send the refresh token as an access token.

## 5. End-to-end check

With the API running, open a second Git Bash terminal:

```bash
AUTH_FLOW_PASSWORD='your-local-test-password' bash ./auth-flow.sh
```

Or set `AUTH_FLOW_PASSWORD` in your shell before running `npm run auth-flow`.

The script checks registration, duplicate registration (409), login, `/auth/me`, tampered JWT rejection (401), refresh rotation, refresh-token replay rejection, public restaurants, protected orders, and identical login failure messages. It also checks response bodies for password/refresh hashes.

For a log-file scan, start the server with:

```bash
npm run start:dev 2>&1 | tee auth-flow.log
```

Then run:

```bash
APP_LOG_FILE=auth-flow.log AUTH_FLOW_PASSWORD='your-local-test-password' bash ./auth-flow.sh
```

## 6. Day 61 Git branch

From your Day 60 commit:

```bash
git checkout -b day-61
```

After `npm run build` and `bash ./auth-flow.sh` pass:

```bash
git add .
git commit -m "Replace API key authentication with JWT"
git push -u origin day-61
```

See `SECURITY.md` and `docs/api-standard.md` for security and error-response details. The repositories remain in-memory for this course exercise.
