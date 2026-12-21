# ## Completed
- Step 1: Project setup ✅
- Step 2: Database schema, seed data, types ✅
- Step 3: Authentication and roles ✅

## In progress
Step 4: Items (shown as "Products")

## Decisions made (add)
- Auth: bcryptjs + jose, signed JWT in httpOnly cookie, 8-hour session
- proxy.ts protects all routes by default; admin paths listed in ADMIN_PREFIXES
- API routes must also check the session and role themselves

- Deadline moved to December 28, 2026 (4.5 hours per day)