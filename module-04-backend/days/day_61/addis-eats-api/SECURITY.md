# Security notes — Day 61

- Passwords are hashed with Argon2 before storage.
- Refresh tokens are hashed with Argon2 and checked against the stored hash before rotation.
- Access and refresh JWTs use independent secrets, separate token types, and HS256 algorithm pinning.
- The global JWT guard protects routes unless they are explicitly marked public.
- Authorization headers, password fields, hashes, tokens, and phone fields are redacted from request logs.
- Never commit `.env`. Generate independent random secrets of at least 32 characters.
- The repository is in-memory and is for the learning exercise, not production persistence.

Before pushing, inspect the entire Git history for previously committed credentials. Rotate any real credential that was committed. Removing a secret from the latest file does not remove it from Git history; rewrite affected history with care.
