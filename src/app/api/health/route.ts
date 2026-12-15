import { database, hasDatabase } from "@/lib/server/database";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    if (!hasDatabase())
      return Response.json(
        { status: "local" },
        { headers: { "Cache-Control": "no-store" } },
      );
    await database().query("SELECT 1 FROM schema_migrations LIMIT 1");
    return Response.json(
      { status: "ok" },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { status: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
