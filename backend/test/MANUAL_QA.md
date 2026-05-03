# Manual QA — booking edge cases

Run Postgres (`docker compose up -d`), apply migrations and seed, start API (`npm run start:dev` in `backend/`), then verify:

1. **Outside hours**: Pick a `startAt` before open or after close (UTC); `POST /api/bookings` should reject with a clear error.
2. **Break overlap**: Choose a slot overlapping configured break; booking should fail.
3. **Mechanic capacity**: With multiple overlapping bookings consuming all mechanics, additional overlapping bookings should fail.
4. **Inventory**: Booking last unit succeeds once; a second concurrent booking for the same part should fail or roll back (use two parallel clients against one remaining unit).
5. **30-minute grid**: Non-aligned `startAt` should return validation error from `POST /api/bookings`.

Swagger: `http://localhost:4000/api/docs`
