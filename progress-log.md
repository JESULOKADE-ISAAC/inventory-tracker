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

## Completed
- Step 4a: app layout, nav bar, products list, GET /api/products ✅

## In progress
Step 4b: create, edit, delete products (admin)

## Decisions made (add)
- Logged-in pages live in app/(app)/ so they share the nav bar layout
- Low-stock flag is calculated in SQL (quantity <= reorder_level) in lib/products.ts