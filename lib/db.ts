import type { QueryResultRow } from "pg";
import { Pool } from "pg";

// In development, Next.js reloads modules often. Without this cache, every
// reload would create a new Pool and eventually exhaust Postgres connections.
const globalForPool = globalThis as unknown as { pgPool?: Pool };

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Add it to .env.local");
  }
  return new Pool({ connectionString });
}

export const pool: Pool = globalForPool.pgPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForPool.pgPool = pool;
}
// Typed query helper. Always pass user input through `params` ($1, $2, ...),
// never by joining strings. That is what prevents SQL injection.
export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await pool.query<T>(text, params);
  return result.rows;
}