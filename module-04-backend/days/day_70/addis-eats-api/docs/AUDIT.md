# Day 70 — Integration audit

Counts below are source-tree counts taken from the supplied Day 69 ZIP and the integrated Day 70 source tree. A reference count is the number of matching source occurrences; a seed count is the number of seeded records/values. A zero after count means the pattern is absent from the audited source scope.

| # | Audit item | Before | After | Note |
|---:|---|---:|---:|---|
| 1 | Direct environment reads outside `src/config/configuration.ts` | 21 | 0 | All environment reads now live in the single validated configuration module. |
| 2 | Nest circular-reference helper references | 0 | 0 | No forward references were present or introduced; the module graph remains acyclic. |
| 3 | Legacy API-key guard references | 5 | 0 | The obsolete API-key guard and its security-probe route/provider were removed. |
| 4 | Console logging calls in source/tests | 1 | 0 | The triage score now uses the structured Pino logger. |
| 5 | Hard-coded fallback JWT secrets | 1 | 0 | JWT signing uses the validated `appConfig.jwtSecret`; the local value is supplied through `.env.example`. |
| 6 | Seeded order records | 3 | 6 | One record now represents each defined order status. |
| 7 | Distinct order statuses represented in seed | 3 | 6 | Pending, Confirmed, Preparing, Ready, Delivered and Cancelled are represented. |
| 8 | Seeded role categories | 1 | 4 | The seed now includes CUSTOMER, STAFF, ADMIN and RESTAURANT. |
| 9 | Seeded customer accounts | 0 | 2 | Two deterministic customer accounts are created for the collection and policy checks. |
| 10 | Configuration validation rule groups | 0 | 6 | Validation covers environment name, JWT secret length, seed password length, AI provider enum, staff email and positive integer ports. |
| 11 | Idempotent seed guards | 0 | 2 | User records are upserted by stable ID/email; orders are inserted only when the seed ID is absent. |
| 12 | Documented known gaps | 0 | 5 | Five limitations are recorded in `GAPS.md` with reasons and next steps. |

## Audit notes

- The direct environment-read count was 21 in the provided Day 69 TypeScript source files. Day 70 centralizes those reads in `src/config/configuration.ts`.
- The legacy guard count includes its import, decorator, module provider and guard declaration references.
- The seeded-role count is the number of distinct role values intentionally created by the Day 70 demo seed, not the number of user accounts. There are five accounts: two customers plus one each for STAFF, ADMIN and RESTAURANT.
- The two idempotency guards are separate protections: user upsert and order existence check.
- The source counts document the code changes; they do not claim that a clean-clone Newman run or a fresh Redis-backed integration test has passed. Run the verification commands in the README and record the actual result before submission.
