-- Fix Prisma P1000 when using localhost Postgres on port 5433 without the gearUp role.
-- Run as a superuser (often `postgres`), for example:
--   psql -h localhost -p 5433 -U postgres -d postgres -f prisma/setup-local-user.sql
--
-- If `gearup` or database `gearup` already exists, you may see errors — adjust or ignore.

CREATE USER gearup WITH PASSWORD 'gearup';
CREATE DATABASE gearup OWNER gearup;
