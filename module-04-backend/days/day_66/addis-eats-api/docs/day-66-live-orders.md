# Day 66 — Live Orders

## What was added

- `/orders` Socket.IO namespace with an explicit origin allow-list and credentials.
- `OrdersGateway` logs initialization, connection authentication, and disconnect lifecycle events.
- Access-token verification occurs in `handleConnection`; missing, invalid, expired, and refresh tokens are disconnected.
- Authenticated user data is stored at `socket.data.user`; sockets join `user:{id}`. Restaurant users also join `restaurant:{id}`.
- `watchOrder` checks `OrderPolicy.can()` before joining `order:{id}`. Missing and unauthorized orders return the same `Order is not available.` WebSocket exception.
- `OrderService` publishes the fact event `order.status.changed`; the gateway listens with `@OnEvent` and emits to the order room. The service has no gateway import.
- Static browser client: `http://localhost:3000/day66-client.html`.

## Install and run

From `day_66/addis-eats-api`:

```bash
npm install
npm run build
npm run start:dev
```

The existing Day 65 `.env` configuration still applies. Optionally configure the exact browser origins:

```env
WS_CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

## Browser verification

1. Register or log in as two different customer accounts using `/api/v1/auth/register` and `/api/v1/auth/login`.
2. Create an order while authenticated as Dawit. Copy its returned order ID and access token.
3. Open `http://localhost:3000/day66-client.html` in Tab A. Paste Dawit's access token and order ID, then connect.
4. Open the same page in Tab B. Paste Almaz's access token and the same Dawit order ID, then connect.
5. Tab A should report that it is watching and show the current order. Tab B should receive `Order is not available.` and must not join the order room.
6. In a third tab or Postman, authenticate as the owner and PATCH `/api/v1/orders/{id}/status` with a valid next status. Tab A should display `LIVE STATUS CHANGE` without refresh; Tab B should not receive it.
7. Disconnect and reconnect Tab A. The client automatically requests `watchOrder` again and re-fetches the current order after the server acknowledges the watch.

## Important project-model note

The Day 65 project registers new users as `CUSTOMER`; it does not yet include a restaurant-account provisioning flow. The gateway supports restaurant JWT claims (`role: RESTAURANT` and `restaurantId`) if such accounts are provisioned by a trusted server-side process. Do not let a public customer registration request choose its own role or restaurant ID.
