# MESA API

The restaurant API behind every MESA website (NestJS 11, MongoDB/Mongoose, S3 for photos).
Each client runs their own copy with their own database and `SITE_CONFIG_PATH`.

## Run it locally

```bash
cp .env.example .env      # fill in MONGODB_URI, the secrets, S3 and MEDIA_BASE_URL
npm install
npm run start:dev         # http://localhost:8000/api/v1
npm run create-admin      # the first admin account for the admin panel
```

Health check: `GET /api/v1/health` (pings the database).

## Map

| Where                                     | What                                                                             |
| ----------------------------------------- | -------------------------------------------------------------------------------- |
| `src/features/auth`                       | Sign-up, sign-in (password, Google), sessions, refresh, password reset, lockouts |
| `src/features/two-factor`                 | TOTP two-step sign-in, recovery codes, trusted devices                           |
| `src/features/orders`                     | Checkout, orders, payments (gateway, webhook, reconciler), admin board, refunds  |
| `src/features/reservations`               | Availability, bookings, admin                                                    |
| `src/features/menu`, `promotions`, `cart` | The menu, sales, the guest's cart                                                |
| `src/features/messages`, `newsletter`     | Contact form inbox, newsletter and campaigns                                     |
| `src/features/mail`                       | SMTP sending and every email template                                            |
| `lib/security`                            | Client IP, origin check, MFA policy, password policy, TOTP                       |
| `src/config/env.ts`                       | Every environment variable, checked at start-up                                  |

## Security in short

- Cookie JWTs (15 min access, 30-day refresh with rotation and reuse detection), helmet,
  CORS limited to `CLIENT_ORIGIN`, an origin check on cookie requests, rate limits everywhere.
- Wrong passwords lock an account per IP (5 tries) and account-wide (50 tries an hour).
- The admin team signs in with two steps (`MFA_REQUIRED_ROLES`).
- Orders are HMAC-signed (`ORDER_SIGNING_SECRET`); online payments are always re-read from
  the provider before an order is marked paid.

## Online payments

`payment-gateway.ts` defines the provider interface; `NoPaymentGateway` (online payments
off) is the default in `orders.module.ts`. A real provider implements `start`, `check`,
`refund` and `paymentIdFromWebhook`, and its webhook URL is
`https://<api>/api/v1/payments/webhook`. `PaymentReconciler` re-reads waiting payments every
5 minutes as a safety net.

## Scripts

| Command                                | Does                              |
| -------------------------------------- | --------------------------------- |
| `npm run start:dev`                    | API with reload                   |
| `npm run build` / `npm run start:prod` | Production build / run it         |
| `npm run lint`                         | ESLint                            |
| `npm run create-admin`                 | Create or promote the first admin |
