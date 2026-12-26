import type { PoolClient, QueryResultRow } from "pg";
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

// Runs several queries as one unit: all succeed, or none are saved.
export async function withTransaction<T>(
  work: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release(); // always give the connection back to the pool
  }
}

// PostgreSQL error code 23505 means a UNIQUE rule was broken (duplicate SKU).
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}