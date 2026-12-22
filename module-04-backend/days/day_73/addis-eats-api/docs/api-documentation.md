# Addis Eats API – Day 65 Notification Documentation

## Base URL

`http://localhost:3000/api/v1`

## Authentication

Creating an order requires a JWT access token. Register or log in, then send:

`Authorization: Bearer <accessToken>`

The email address used for the confirmation is read from the authenticated order owner. Do not send an email address in the order request body.

## 1. Register a customer

- **Method:** `POST`
- **Path:** `/auth/register`
- **Success:** `201 Created`

Example body:

```json
{
  "name": "Test Customer",
  "email": "customer@example.com",
  "password": "ExamplePass123!"
}
```

The response includes the customer's access and refresh tokens. Use `accessToken` for the order request.

## 2. Log in

- **Method:** `POST`
- **Path:** `/auth/login`
- **Success:** `200 OK`

Example body:

```json
{
  "email": "customer@example.com",
  "password": "ExamplePass123!"
}
```

## 3. Create an order

- **Method:** `POST`
- **Path:** `/orders`
- **Authentication:** JWT access token
- **Success:** `201 Created`
- **Response header:** `Location: /api/v1/orders/{id}`

Example body:

```json
{
  "restaurantId": 1,
  "customer": "Test Customer",
  "area": "Bole",
  "lines": [
    { "dishId": 1, "quantity": 2 }
  ]
}
```

The API calculates item subtotal, delivery fee, and grand total from stored dish prices and delivery-area fees. The owner name, ID, and email are taken from the JWT access token. The owner's email is stored with the order for notification delivery and is omitted from API responses.

### Response statuses

| Status | Meaning |
|---|---|
| `201` | Order was created. Notification delivery runs outside the request path. |
| `400` | Request body or one of its fields is invalid. |
| `401` | Access token is missing, invalid, expired, or not an access token. |
| `404` | Restaurant or dish does not exist. |
| `409` | Restaurant is inactive. |
| `422` | A selected dish does not belong to the selected restaurant. |

## Notification behavior

- Subject format: `Order confirmed · {Restaurant} · {ETB total}`.
- The total is the order grand total, including the delivery fee.
- The HTML and plain-text templates contain the same order facts.
- The confirmation has one link to `{APP_BASE_URL}/orders/{orderId}`.
- The recipient comes from `order.owner.email`.
- The idempotency key is `order-confirmed:{orderId}`.
- A successful notification is sent only once for that key.
- If the mailer fails, the failure is logged without the full email address and the already-created order still returns `201 Created`.

## Local console mailer output

The console mailer writes both files to:

`./tmp/mail/`

Each notification creates a `.html` file and a `.txt` file. Filenames are SHA-256 hashes of the idempotency key. The recipient is masked in logs. The `tmp` directory is gitignored.

## Environment variables

```env
PORT=3000
JWT_SECRET=replace-with-a-long-random-secret
APP_BASE_URL=http://localhost:3000
```

Use a private, strong `JWT_SECRET` in local development. Do not commit `.env`.
