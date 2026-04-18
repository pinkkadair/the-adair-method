# Adair Method Backend

## Setup

1. Copy env template:
   - `cp .env.example .env`
2. Install dependencies:
   - `npm install`
3. Apply database migration:
   - `npm run prisma:migrate -- --name init`
4. Generate prisma client:
   - `npm run prisma:generate`
5. Optional seed provider account:
   - `npm run prisma:seed`
6. Start API:
   - `npm run dev`

## Automated tests

From `backend/`:

- `npm test` (uses `file:./test.db`, runs `prisma db push`, then API integration tests)

Public registration creates **patient** accounts only. Provider accounts can be created via:

- `npm run prisma:seed` (demo provider), or
- `POST /api/auth/bootstrap-staff` when `STAFF_BOOTSTRAP_SECRET` is set in `.env` (body: `secret`, `email`, `password`, `fullName`, `role`: `PROVIDER` | `ADMIN`). Disable or rotate the secret after onboarding in production.

## Key Endpoints

- `POST /api/auth/register` (patient only)
- `POST /api/auth/bootstrap-staff` (only if `STAFF_BOOTSTRAP_SECRET` is configured)
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `POST /api/questionnaire/submissions`
- `GET /api/questionnaire/submissions/latest`
- `POST /api/bookings`
- `GET /api/bookings/mine`
- `GET /api/bookings/all` (provider/admin only)
- `PATCH /api/bookings/:bookingId/status` (provider/admin only)
- `GET /api/provider/patients` (provider/admin only)
