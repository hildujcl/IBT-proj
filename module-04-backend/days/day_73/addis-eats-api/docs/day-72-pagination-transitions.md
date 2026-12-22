# Day 72 — Shared pagination and order transitions

## Shared page response

All collection endpoints use the same response shape:

```json
{
  "data": [],
  "total": 0,
  "limit": 20,
  "offset": 0
}
```

`limit` defaults to 20 and must be from 1 through 50. `offset` defaults to 0 and cannot be negative. Invalid values return HTTP 400 using the API's standard exception filter.

The shared type and helpers live in `src/common/pagination/page.ts`. Restaurants, open restaurants, dishes, dishes filtered by restaurant, restaurant-specific dishes, and orders use this response shape.

## Order status transitions

The single source of truth is `TRANSITIONS` in `src/order/order.types.ts`. `OrderService.updateStatus` checks it through `isAllowedStatusTransition` before updating the repository and emitting the status-changed event.

The existing model has six statuses: Pending, Confirmed, Preparing, Ready, Delivered, and Cancelled. Therefore the complete from/to matrix has 6 × 6 = 36 cases. The table-driven test covers every pair. Exactly six pairs are permitted:

- Pending → Confirmed
- Pending → Cancelled
- Confirmed → Preparing
- Confirmed → Cancelled
- Preparing → Ready
- Ready → Delivered

Delivered and Cancelled are terminal states.

## Verification status

Source changes and tests have been added. This archive was created without `node_modules`, and this environment does not have the project's dependencies installed. Run `npm install`, `npm run build`, and `npm test -- --runInBand` locally before treating the work as verified. Regenerate `openapi.json` and the Postman collection after the build.
