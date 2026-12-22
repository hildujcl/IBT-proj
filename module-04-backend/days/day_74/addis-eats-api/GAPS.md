# GAPS — Day 74 review

These are known limitations of the coursework integration. They are recorded rather than hidden.

| # | Gap | Why it remains | Impact / next step |
|---|---|---|---|
| 1 | Business repositories are in memory. | The coursework stages use in-memory repositories and no database migration was part of this integration brief. | Restaurant, dish, order, and user data are reset when the API process restarts. Replace repositories with a database-backed adapter before production. |
| 2 | The default AI provider is a fake classifier. | Day 67 must run without an API key or external network dependency. | The app is deterministic for local tests but does not provide real model classification by default. Configure the optional provider only when credentials and policy approvals exist. |
| 3 | Email delivery uses a console mailer. | The assignment requires a local, testable mailer abstraction; no production email provider credentials were supplied. | Messages are written as local previews, not delivered to customers. Add a real provider adapter and secret management before production. |
| 4 | Image files use local disk storage. | Day 64 specifies local storage for the coursework implementation. | Files are tied to one machine and are not shared across multiple instances. Move to object storage with access controls and backups for deployment. |
| 5 | Redis is a single local dependency. | Day 68 demonstrates BullMQ retries and worker recovery with a local Redis service. | There is no Redis high availability, managed queue monitoring, or production alerting configuration. Use managed Redis and operational monitoring before production. |

No gap is described as completed when it is not implemented.

## Day 74 reflection — what would I change?

If I started again, I would define the persistence and authorization contracts before implementing the feature modules. I would write the route-by-role matrix and executable policy tests alongside each controller instead of leaving authorization verification until the integration stage. I would add a committed dependency lockfile and a clean-clone verification script from the first integration day.

## Day 74 verification status

This archive is a Day 74 candidate assembled from the supplied Day 71–73 snapshots, not a claim that all assessment checks have passed. The supplied Day 73 snapshot still contains pending authorization-matrix cells and explicitly says its Redis, WebSocket, clean-clone, and end-to-end event-flow checks were not verified. Complete those checks on the current branch and record actual evidence before submission.
