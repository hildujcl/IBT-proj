# API error standard

Errors use the existing Day 60 response shape: `statusCode`, `message`, `path`, `timestamp`, and `requestId`.

- **401 Unauthorized:** missing, expired, malformed, or invalid Bearer access token; invalid refresh token.
- **409 Conflict:** an account with the submitted email already exists.
- **400 Bad Request:** malformed request body or invalid fields.

Registration and `/auth/me` return a safe user projection only. Password hashes and refresh hashes are never returned. Login uses one generic message for an unknown email and an incorrect password.
