# Security Report – Day 63

## 1. Overview

This document describes the security improvements implemented in the Addis Eats API as part of Day 63: Harden and Attack.

The goal was to protect the API against common attacks, validate incoming requests, secure authentication routes, and prevent abuse.

## 2. Security Improvements

### Security Headers

- Added Helmet security middleware.
- Removed the `X-Powered-By` response header.
- Enabled HTTP Strict Transport Security (HSTS).

### CORS Protection

- Restricted allowed origins to an explicit configuration list.
- Configured allowed HTTP methods.
- Enabled credentials only for trusted origins.

### Rate Limiting

- Configured a global limit of 300 requests per minute.
- Applied stricter limits to login, registration, and refresh endpoints.
- Excluded the health-check endpoint from throttling.
- Added `Retry-After` information to rate-limit responses.

### Request Validation

- Added request body-size limits.
- Rejected unknown properties in write requests.
- Used explicit field assignment when creating records.
- Continued using manual validation without `class-validator` or `class-transformer`.

### Authentication and Authorization

- Implemented JWT access and refresh tokens.
- Protected private routes using JWT authentication.
- Added role-based access control.
- Assigned the CUSTOMER role during registration.
- Prevented users from choosing their own role through the registration body.

### Error Handling

- Used the global exception filter.
- Maintained the standard API error response format.
- Included request IDs in error responses.
- Prevented internal stack traces from being exposed to clients.

## 3. Attack Testing Results

The following table records the ten security checks performed for Day 63.

| No. | Attack / Test                                 | Expected Result            | Actual Result        |
| --- | --------------------------------------------- | -------------------------- | -------------------- |
| 1   | Request without authentication                | 401 Unauthorized           | Pending verification |
| 2   | Invalid JWT token                             | 401 Unauthorized           | Pending verification |
| 3   | Expired JWT token                             | 401 Unauthorized           | Pending verification |
| 4   | Wrong API key                                 | 403 Forbidden              | Pending verification |
| 5   | Repeated login attempts                       | 429 Too Many Requests      | Pending verification |
| 6   | Request from an unapproved origin             | CORS request rejected      | Pending verification |
| 7   | Request with an oversized body                | 413 Payload Too Large      | Pending verification |
| 8   | Registration with an unexpected role property | 400 Bad Request            | Pending verification |
| 9   | Request exceeding the global rate limit       | 429 Too Many Requests      | Pending verification |
| 10  | Request designed to expose internal errors    | No stack trace in response | Pending verification |

**Note:** Replace each pending result with the actual result after running the tests.

## 4. Additional Verification

- Six consecutive incorrect login attempts were tested against the configured login limit.
- The response was checked for HTTP 429 and a `Retry-After` header.
- 400 restaurant read requests per minute were checked against the global limit.
- Registration was tested with an unexpected `role` property.
- Error responses were checked to ensure stack traces were not exposed.

## 5. Security Configuration

Sensitive values are stored in environment variables rather than committed to source control.

Important environment variables include:

- `JWT_SECRET`
- `API_KEY`
- `CORS_ORIGINS`
- `PORT`

The `.env` file must remain excluded from Git.

## 6. Limitations

- User and application data are stored in memory.
- Data is not persistent after restarting the application.
- Production deployment requires properly configured secrets and HTTPS.
- In-memory rate limiting is suitable for this coursework setup but is not shared across multiple application instances.

## 7. Conclusion

Day 63 focused on strengthening the Addis Eats API through security headers, restricted CORS, rate limiting, request validation, JWT authentication, authorization, and safer error handling.

The security tests help verify that the implemented protections behave as expected.


## Day 74 verification status — 2026-12-22

The Day 71–73 archive supplied for this package does not contain execution evidence for the full security suite. Do not mark the Day 63 checks or the three Day 73 additions as passed until they have been rerun against the current clean clone and their actual outcomes recorded here. The Day 74 Postman folder adds OpenAPI-tag and request-correlation checks; it does not replace authorization, rate-limit, payload-size, or two-client WebSocket tests.
