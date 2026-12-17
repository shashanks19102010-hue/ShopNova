# Architecture notes

## Request flow

`Next.js / Expo -> Express REST API -> service layer -> Prisma -> PostgreSQL`

Redis is an optional cache/session acceleration layer. PostgreSQL remains the source of truth for users, inventory, carts, orders, payments, coupons and reviews. If Redis is unavailable, database-backed operations continue; shared production rate limits should be configured with a Redis store.

## Commerce invariants

1. Prices and discounts are calculated on the server from the current product record.
2. Checkout re-reads the cart inside a database transaction and verifies stock before decrementing inventory.
3. Order items capture immutable name/SKU/unit-price snapshots so catalogue changes do not rewrite old receipts.
4. Payment is a separate state machine. A provider webhook with signature verification is required before marking an online payment as paid.
5. A review is unique per user/product and is accepted only after a delivered order includes that product.
6. Seller/admin permissions are checked by API middleware, not merely by hiding UI links.

## Suggested next production increments

- Add a durable Redis-backed rate-limit store and queue for email/notifications.
- Add S3/Cloudinary uploads with MIME sniffing, size limits, malware scanning, and signed upload URLs.
- Run `npm run db:expire-orders` from a scheduler every 5 minutes to release stock for unpaid online orders older than 30 minutes.
- Add observability, audit events, backup/restore drills, return-label workflows, tax/shipping integrations, and CI deployment gates.
