# Day 73 — Order status event flow

## Intended flow

1. `OrderService.create()` persists an order and emits `order.created`; `OrderService.updateStatus()` persists an allowed transition and emits `order.status.changed`.
2. `OrdersGateway` consumes `order.status.changed` and notifies clients subscribed to the order room.
3. `OrderStatusQueueListener` consumes both domain events and adds retryable BullMQ jobs to `notifications`.
4. `NotificationsProcessor` consumes the jobs and writes structured completion logs with the originating request ID.
5. `OrderService` owns business rules and repository operations; it imports neither the gateway nor BullMQ queue types.

## Correlation fields

The event carries `requestId`, `orderId`, `restaurantId`, `ownerId`, and `status`. The queue payload intentionally contains identifiers and status only; it does not copy access tokens or customer contact details.

## Local verification still required

- Start the API and Redis/Memurai worker.
- Authenticate two browser sessions with separate accounts.
- Verify only authorized clients receive the order-room event.
- Change one order status and capture the matching request ID in the API, gateway, queue-enqueue, and worker logs.
- Verify the worker processes exactly one deterministic job for a given order/status pair.

The source wiring and focused queue-listener tests are present, but runtime checks have not yet been performed.
