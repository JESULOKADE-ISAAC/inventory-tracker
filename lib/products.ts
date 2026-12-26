import { query } from "@/lib/db";
import type { Product } from "@/types/products";

// One function used by both the page and the API route, so the low-stock
// rule lives in exactly one place.
export async function getProducts(): Promise<Product[]> {
  return query<Product>(
    `SELECT id, name, sku, category, unit, quantity, reorder_level,
            created_at, updated_at,
            (quantity <= reorder_level) AS is_low_stock
     FROM items
     ORDER BY name ASC`
  );
}