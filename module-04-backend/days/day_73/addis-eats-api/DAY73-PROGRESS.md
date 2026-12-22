# Day 73 progress — working checkpoint, not ready to submit

This package builds cumulatively on the Day 72 archive.

## Implemented in this pass

- Added `OrderStatusQueueListener`, subscribed to `order.status.changed`.
- The listener enqueues a retryable, deterministic BullMQ job on the existing `notifications` queue.
- Added an `order.status.changed` worker case that logs the processed order, restaurant, status, job ID, and request correlation ID.
- Included the request ID in the domain event and in the WebSocket status notification payload.
- Added a focused unit test for queue enqueue behavior.

## Verified by source inspection only

- `OrderService` emits `order.status.changed` after a successful status update.
- `OrdersGateway` subscribes to that event and emits to the order-specific room.
- The queue listener subscribes to the same event and enqueues a worker job.

## Not yet verified / not complete

- Dependencies are not installed in this archive; run build and all tests locally.
- Run the event flow with Redis/Memurai and confirm one event reaches both the gateway and queue worker.
- Complete the route-by-role authorization matrix and executable matrix checks.
- Complete missing route policies, including the restaurant-owned dish update policy, and add the required ten collection cases.
- Re-run the ten Day 63 security checks and add three new checks for Day 73 routes; record actual outcomes and date in `SECURITY.md`.
- Demonstrate restaurant-room targeting with two accounts in two browser sessions.
- Confirm `OrdersService` imports neither the gateway nor queue implementation.
- Rewrite `GAPS.md` with a reason for every remaining gap and move verified resolutions out of `DESIGN.md` Section 7.
- Run the clean-clone check and push the `day-73` branch.

Do not treat this checkpoint as a completed Day 73 submission. No runtime, Redis, Postman, browser, clean-clone, or Git-push verification is claimed.
