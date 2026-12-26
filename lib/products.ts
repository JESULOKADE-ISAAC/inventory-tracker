import { query, withTransaction } from "@/lib/db";
import type { Product, ProductInput } from "@/types/products";

const PRODUCT_COLUMNS = `id, name, sku, category, unit, quantity, reorder_level,
  created_at, updated_at, (quantity <= reorder_level) AS is_low_stock`;

export async function getProducts(): Promise<Product[]> {
  return query<Product>(`SELECT ${PRODUCT_COLUMNS} FROM items ORDER BY name ASC`);
}

export async function getProductById(id: number): Promise<Product | null> {
  const rows = await query<Product>(
    `SELECT ${PRODUCT_COLUMNS} FROM items WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

// Creates the item and, if it starts with stock, the "Opening stock"
// movement, in one transaction. This keeps your schema rule true:
// every quantity is backed by a movement record.
export async function createProduct(
  input: ProductInput,
  userId: number
): Promise<Product> {
  return withTransaction(async (client) => {
    const inserted = await client.query<Product>(
      `INSERT INTO items (name, sku, category, unit, quantity, reorder_level)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${PRODUCT_COLUMNS}`,
      [input.name, input.sku, input.category, input.unit, input.quantity, input.reorder_level]
    );
    const product = inserted.rows[0];

    if (input.quantity > 0) {
      await client.query(
        `INSERT INTO stock_movements (item_id, user_id, type, quantity, note)
         VALUES ($1, $2, 'in', $3, 'Opening stock')`,
        [product.id, userId, input.quantity]
      );
    }
    return product;
  });
}

// Quantity is deliberately not updated here.
export async function updateProduct(
  id: number,
  input: ProductInput
): Promise<Product | null> {
  const rows = await query<Product>(
    `UPDATE items
     SET name = $1, sku = $2, category = $3, unit = $4,
         reorder_level = $5, updated_at = NOW()
     WHERE id = $6
     RETURNING ${PRODUCT_COLUMNS}`,
    [input.name, input.sku, input.category, input.unit, input.reorder_level, id]
  );
  return rows[0] ?? null;
}

export type DeleteResult = "deleted" | "not_found" | "has_history";

export async function deleteProduct(id: number): Promise<DeleteResult> {
  return withTransaction(async (client) => {
    const history = await client.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM stock_movements WHERE item_id = $1",
      [id]
    );
    if (Number(history.rows[0].count) > 0) return "has_history";

    const result = await client.query("DELETE FROM items WHERE id = $1", [id]);
    return (result.rowCount ?? 0) === 0 ? "not_found" : "deleted";
  });
}