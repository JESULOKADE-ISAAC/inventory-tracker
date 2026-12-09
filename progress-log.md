# Progress Log

## Completed
- Step 1: Project setup

## In progress
Step 2: Database tables and seed data

## Decisions made
- Database: local PostgreSQL (database name: inventory_tracker)
- Driver: node-postgres (`pg`) with plain SQL, no ORM
- Connection via DATABASE_URL in .env.local; .env.example committed
- Next.js 16 has Cache Components enabled, so no `export const dynamic` in route files

## Known issues
(none)