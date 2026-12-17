# SuperNova Commerce

A full-stack commerce monorepo based on the attached *E-Commerce Platform Project Document*. The architecture uses one REST API shared by the web storefront and Expo mobile app.

## Workspace layout

```text
SuperNova/
├── apps/
│   ├── api/                 # Express + TypeScript + Prisma REST API
│   │   ├── prisma/           # Relational schema and seed data
│   │   ├── src/modules/      # Auth, catalog, cart, orders, reviews, admin
│   │   └── tests/            # Jest + Supertest API tests
│   ├── web/                 # Next.js App Router storefront and admin UI
│   └── mobile/              # Expo + React Navigation app
├── packages/shared/         # Shared schemas, types, and utilities
├── docs/                    # Project requirements source
├── docker-compose.yml        # PostgreSQL + Redis for local development
└── .env.example
```

## Requirements

- Node.js 22.13+ (Node 22 LTS recommended; required by the selected Expo SDK)
- npm 10+
- Docker Desktop or another PostgreSQL 16 + Redis 7 installation
- Expo Go or an Android/iOS simulator for mobile development

## Local setup

1. Copy `.env.example` to the monorepo root as `.env`. The API, Next.js and Expo dynamic configs load this shared file; set strong unique JWT secrets. Set `SEED_ADMIN_PASSWORD` to a unique local-only value; never reuse it elsewhere.
2. Start infrastructure: `docker compose up -d`.
3. Install workspace dependencies: `npm install`.
4. Generate the Prisma client: `npm run db:generate`.
5. Create and apply the initial migration: `npm run db:migrate -- --name init`.
6. Add development catalogue data and an admin: `npm run db:seed`.
7. Start API and web: `npm run dev`.
8. Start mobile in another terminal: `npm run dev:mobile`.
9. For a physical phone, set `EXPO_PUBLIC_API_URL` to your development computer’s LAN address (for example `http://192.168.1.20:4000/api/v1`) rather than `localhost`.
10. For Expo SDK package alignment, run `npm run doctor --workspace @supernova/mobile`; apply CLI suggestions with `npx expo install --fix` from `apps/mobile`.

Web: http://localhost:3000  |  API health: http://localhost:4000/health  |  API base: http://localhost:4000/api/v1

## Environment and security

- `.env.example` lists all supported variables. Never commit `.env` or secrets.
- Access JWTs are short-lived. Refresh tokens are stored as hashes and rotated on refresh; browser refresh tokens are `HttpOnly` cookies.
- Passwords use bcrypt. Inputs are validated with Zod. Admin routes require the `ADMIN` role on the server.
- Product prices, discounts, stock changes, coupon eligibility, and order totals are calculated by the API. Checkout accepts an `Idempotency-Key` header to protect against accidental duplicate submissions. Never accept a total from the browser as authoritative.
- Online payments use Razorpay or Stripe and must be confirmed by a verified provider webhook before an order is marked paid. For local development, use Cash on Delivery until sandbox keys and webhook secrets are configured. An external scheduler should run the unpaid-order expiry job every five minutes; a late provider capture on a cancelled order is flagged for refund review rather than reopening the order.
- In production, configure HTTPS, strict CORS origins, SMTP, a real payment provider, managed database/Redis, backups, and image storage. Rotate all credentials before launch.

## Tests and quality checks

```bash
npm test                       # Jest/Supertest API + Vitest web + Expo unit suite
npm run test:e2e               # Playwright critical-flow suite
npm run typecheck
npm run build
```

The source includes backend auth/catalog/cart/order tests, UI component tests, and Playwright storefront/authentication scenarios. Integration tests that need PostgreSQL require the local database and migrations. CI should run lint, typecheck, unit/integration tests, and Playwright against a disposable database.

## API overview

- `POST /api/v1/auth/register|login|refresh|logout|forgot-password|reset-password`
- `GET /api/v1/products`, `GET /api/v1/products/:slug`, `GET /api/v1/products/search/suggestions`
- `GET|POST /api/v1/cart`, `PATCH|DELETE /api/v1/cart/items/:itemId`
- `POST /api/v1/orders`, `GET /api/v1/orders`, `GET /api/v1/orders/:id`
- `POST /api/v1/reviews`, `GET /api/v1/reviews/product/:slug`
- `GET|POST /api/v1/wishlist`, `DELETE /api/v1/wishlist/:productId`
- Admin resources under `/api/v1/admin/*` (server-side role-protected); public active campaigns at `GET /api/v1/banners`.
- Signed-in recent history at `GET /api/v1/account/recently-viewed`; product detail requests attach view records when a valid bearer token is present.

## Deployment outline

- Web: Vercel or another Next.js-compatible host.
- API: Railway, Render, Fly.io, or a container platform.
- Database/Redis: managed PostgreSQL and Redis with TLS and backups.
- Mobile: Expo EAS Build for signed Android/iOS builds (`cd apps/mobile && npx eas build --platform android --profile preview`). The app currently supports COD checkout; online Razorpay/Stripe checkout is implemented in the web client.
- Configure environment variables independently per environment. Apply migrations as a deployment step, not at application startup.

## Current implementation boundary

This repository is a structured, extensible application baseline with working API modules, schema, seed script, storefront routes, mobile navigation, tests, and payment/email/storage adapters. Production payment credentials, OAuth project settings, SMTP credentials, and managed infrastructure must be supplied by the project owner. A successful local build does not by itself certify a live deployment or external provider account.
