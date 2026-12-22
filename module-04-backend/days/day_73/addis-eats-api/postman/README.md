# Day 69 Postman setup

1. Copy `environments/Local.postman_environment.example.json` to `Local.postman_environment.json` and keep the copied file private (gitignored).
2. Set `baseUrl`, `staffEmail`, and `staffPassword`. The app seeds a STAFF account from `STAFF_EMAIL` and `STAFF_PASSWORD` in its private `.env` at startup. Use the same credentials in the Postman environment.
3. Copy `environments/Staging.postman_environment.example.json` to the ignored Staging environment file and set its `baseUrl` and credentials.
4. Run `npm run postman:generate` to export the current OpenAPI document and regenerate the collection, then `npm run postman:run:local`.
5. The collection setup folder registers/logs in the customer and logs in the seeded staff account, saving both tokens. Collection-level bearer auth uses `customerToken`; staff-specific requests can use `staffToken`.

Never commit the real environment files. They may contain tokens, credentials, or API keys.
