import "server-only";
import { database, hasDatabase } from "./database";

/** Shared cost/abuse ceiling for the public test instance, not an authentication mechanism. */
export async function checkWriteLimit(path: string) {
  if (!hasDatabase()) return null;
  const bucket = path.includes("/imagenes")
    ? "images"
    : path.includes("/reservas/consultar") || path.includes("/reservas/acceso")
      ? "guest-lookup"
      : "writes";
  const limit = bucket === "images" ? 15 : bucket === "guest-lookup" ? 60 : 300;
  const result = await database().query(
    `INSERT INTO request_limits(key,hits,expires_at)
    VALUES($1,1,now()+interval '1 minute') ON CONFLICT(key) DO UPDATE SET
    hits=CASE WHEN request_limits.expires_at <= now() THEN 1 ELSE request_limits.hits+1 END,
    expires_at=CASE WHEN request_limits.expires_at <= now() THEN now()+interval '1 minute' ELSE request_limits.expires_at END
    RETURNING hits`,
    [bucket],
  );
  return result.rows[0].hits > limit
    ? Response.json(
        {
          error:
            "Se alcanzó el límite temporal. Espera un minuto e inténtalo de nuevo.",
        },
        {
          status: 429,
          headers: { "Retry-After": "60", "Cache-Control": "no-store" },
        },
      )
    : null;
}
