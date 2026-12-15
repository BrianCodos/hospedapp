import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { Pool, type PoolClient } from "pg";

const globals = globalThis as typeof globalThis & { hospedappPool?: Pool };
const transaction = new AsyncLocalStorage<PoolClient>();
export function hasDatabase() {
  if (process.env.DATABASE_URL) return true;
  if (process.env.DATABASE_REQUIRED === "true" || process.env.RENDER === "true")
    throw new Error("DATABASE_URL es obligatoria en el entorno desplegado.");
  return false;
}
export function database() {
  if (!hasDatabase()) throw new Error("Base de datos no configurada.");
  if (!globals.hospedappPool) {
    globals.hospedappPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 30000,
      statement_timeout: 15000,
    });
    globals.hospedappPool.on("error", () =>
      console.error(
        "Idle database connection failed; the pool will reconnect.",
      ),
    );
  }
  return transaction.getStore() ?? globals.hospedappPool;
}
const localLocks = new Map<string, Promise<unknown>>();
export async function withCompanyTransaction<T>(
  company: string,
  action: () => Promise<T>,
): Promise<T> {
  if (!hasDatabase()) {
    const previous = localLocks.get(company) ?? Promise.resolve();
    const pending = previous.catch(() => {}).then(action);
    localLocks.set(company, pending);
    try {
      return await pending;
    } finally {
      if (localLocks.get(company) === pending) localLocks.delete(company);
    }
  }
  if (transaction.getStore()) return action();
  const client = await (database() as Pool).connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT pg_advisory_xact_lock(hashtextextended($1, 0))",
      [company],
    );
    const result = await transaction.run(client, action);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
