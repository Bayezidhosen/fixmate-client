# FixMate — Smart Device & Home Appliance Repair Service Platform

FixMate is a full-stack repair marketplace connecting customers with verified technicians across seven device and home appliance categories (`Smartphone`, `Laptop & PC`, `AC`, `Refrigerator`, `TV`, `Washing Machine`, and `Electrical`).

## Key Features

- **Role-Based Access Control**: Dedicated Customer, Technician, and Admin workspaces with server-enforced JWT + HTTPOnly cookie authentication (`401` / `403` enforcement).
- **Public Catalog & Server-Side Filtering**: Search, category filtering, service mode filtering (`Home Visit` / `Shop Drop-off`), sorting, and pagination synced with URL query parameters.
- **Repair Booking Lifecycle**: Strict server-validated state pipeline (`requested` → `accepted` / `rejected` → `in-progress` → `completed` / `cancelled`) with duplicate active booking protection and visual status timeline history.
- **Post-Completion Stripe Payments**: Stripe Checkout integration (with Test Mode checkout support, webhook signature verification, idempotent verification, and downloadable PDF invoices).
- **Technician & Admin Governance**: Technicians create/manage services (edits reset approval to `pending`); Admins review services, manage user roles, audit bookings, and inspect revenue analytics with Recharts.
- **Image Uploads**: Server-side ImgBB API integration with validated local upload fallback.

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, React Router, Recharts, Lucide React, Sonner, jsPDF, date-fns
- **Backend**: Node.js, Express, TypeScript, MongoDB Native Driver (with zero-config local persistent fallback when `MONGODB_URI` is unset), Stripe SDK, Zod

## Database Collections

1. `users` — Customer, technician, and admin profiles (`email` unique index)
2. `services` — Approved, pending, and rejected technician offerings
3. `bookings` — Repair requests, status transitions, `finalAmount`, `paymentStatus`, and `statusHistory`
4. `payments` — Verified payment receipts (`stripeSessionId` and `bookingId` unique indexes)

## Setup & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` from `.env.example`:
   - `MONGODB_URI` & `DB_NAME` (optional in local preview; automatically uses `.data/fixmate.json` when unset)
   - `STRIPE_SECRET_KEY` & `STRIPE_WEBHOOK_SECRET` (Stripe Test Mode keys)
   - `IMGBB_API_KEY` (server-side ImgBB uploads)
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD` (optional; if unset, a one-time First-Run Admin Setup form is available on `/sign-in`)
3. Seed sample data manually (auto-runs on server startup if database is empty):
   ```bash
   npx tsx server/seed.ts
   ```
4. Start the full-stack server on port 3000:
   ```bash
   npm run dev
   ```
5. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Test Payment Instructions

- Customer payments are enabled only when a booking reaches `completed` and `paymentStatus === "unpaid"`.
- In Stripe Test Mode, use test card `4242 4242 4242 4242` with any future expiration date and 3-digit CVC.

## API Overview

- `GET /api/auth/session`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/bootstrap-admin`
- `GET /api/services`, `GET /api/services/stats`, `GET /api/services/mine`, `GET /api/services/:id`, `POST /api/services`, `PATCH /api/services/:id`, `DELETE /api/services/:id`
- `POST /api/bookings`, `GET /api/bookings/my`, `PATCH /api/bookings/:id/cancel`, `POST /api/bookings/:id/review`, `GET /api/bookings/technician`, `PATCH /api/bookings/:id/status`
- `PATCH /api/users/profile`
- `POST /api/payments/create-checkout-session`, `GET /api/payments/verify`, `GET /api/payments/my`, `POST /api/payments/webhook`
- `GET /api/admin/overview`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`, `GET /api/admin/services`, `PATCH /api/admin/services/:id/approval`, `GET /api/admin/bookings`, `GET /api/admin/payments`
- `POST /api/upload`

## Deployment

- **Live URL**: `<DEPLOYED_APP_URL>`
- **Admin Credentials**: Configured via `ADMIN_EMAIL` / `ADMIN_PASSWORD` environment secrets or claimed on first launch.
