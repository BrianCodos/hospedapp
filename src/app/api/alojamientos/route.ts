import { listProperties } from "@/lib/server/catalog";
import { toBookingProperty } from "@/lib/reservations/booking-property";
import { handlePropertyWrite } from "@/lib/server/property-handler";
export const runtime = "nodejs";
export async function POST(request: Request) {
  return handlePropertyWrite(request);
}

export async function GET() {
  try {
    return Response.json((await listProperties(true)).map(toBookingProperty), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json(
      { error: "No se pudo cargar el catálogo de alojamientos." },
      { status: 500 },
    );
  }
}
