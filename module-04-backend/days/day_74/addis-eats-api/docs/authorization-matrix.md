# Authorization matrix — Day 73 verification worksheet

Roles in this API: `CUSTOMER`, `STAFF`, `ADMIN`, `RESTAURANT`.

This is a verification worksheet, not a passing matrix. The current controllers do not yet consistently apply route-level policies, so no role cell is marked as verified.

| Route family | CUSTOMER | STAFF | ADMIN | RESTAURANT | Evidence required |
|---|---|---|---|---|---|
| `GET /restaurants`, `/restaurants/open`, `/restaurants/:id` | Pending | Pending | Pending | Pending | Confirm public-read policy |
| `POST /restaurants` | Pending | Pending | Pending | Pending | Confirm permitted creator roles |
| `DELETE /restaurants/:id` | Pending | Pending | Pending | Pending | Confirm admin-only or documented policy |
| `POST /restaurants/:id/image` | Pending | Pending | Pending | Pending | Confirm owner/admin scope |
| `GET /dishes`, `/dishes/:id`, `/restaurants/:id/dishes` | Pending | Pending | Pending | Pending | Confirm public-read policy |
| `POST /dishes` | Pending | Pending | Pending | Pending | Confirm restaurant ownership policy |
| `PATCH /dishes/:id` | Pending | Pending | Pending | Pending | Add and test DishPolicy |
| `DELETE /dishes/:id` | Pending | Pending | Pending | Pending | Confirm owner/admin scope |
| `POST /dishes/:id/image` | Pending | Pending | Pending | Pending | Confirm owner/admin scope |
| `GET /orders`, `/orders/pending`, `/orders/:id` | Pending | Pending | Pending | Pending | Apply OrderPolicy consistently |
| `POST /orders` | Pending | Pending | Pending | Pending | Customer-only creation policy |
| `PATCH /orders/:id/status` | Pending | Pending | Pending | Pending | Restaurant/Staff/Admin status policy |
| `DELETE /orders/:id` | Pending | Pending | Pending | Pending | Document owner/admin policy |
| `POST /auth/register`, `/auth/login`, `/auth/refresh` | Public | Public | Public | Public | Authentication entry points |
| `GET /system/security/expired-token` | Pending | Pending | Pending | Pending | Development-only restriction |
| WebSocket `/orders` connect/watchOrder | Policy code exists | Policy code exists | Policy code exists | Policy code exists | Exercise with real tokens and two clients |

## Required next action

Resolve each route's intended policy against the course authorization matrix, apply guards/policies in the controllers, then replace every Pending cell with an expected allow/deny result and an executable test. Do not infer authorization from the HTTP method or controller name.
