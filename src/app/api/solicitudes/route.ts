import { z } from "zod";
import { listProperties } from "@/lib/server/catalog";
import { estimateStay } from "@/lib/catalog/estimate";
import { saveBookingRequest } from "@/lib/server/booking-requests";
export const runtime = "nodejs";
const schema = z.object({
  id: z.uuid(),
  propertySlug: z.string().max(100),
  checkIn: z.string().max(10),
  checkOut: z.string().max(10),
  adults: z.number().int().min(1).max(20).optional(),
  childrenAges: z.array(z.number().int().min(0).max(12)).max(19).default([]),
  guests: z.number().int().min(1).max(20),
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(25)
    .regex(/^\+?[\d\s()-]+$/),
});
export async function POST(request: Request) {
  if (
    request.headers.get("origin") &&
    new URL(request.headers.get("origin")!).host !== request.headers.get("host")
  )
    return Response.json({ error: "Origen no permitido." }, { status: 403 });
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Revisa los datos de la solicitud." },
      { status: 400 },
    );
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return Response.json(
      { error: "Completa un nombre, correo y teléfono válidos." },
      { status: 400 },
    );
  const data = parsed.data;
  const stay = (await listProperties()).find(
    (s) => s.slug === data.propertySlug,
  );
  const estimate =
    stay &&
    estimateStay(
      data.checkIn,
      data.checkOut,
      stay.nightlyRate,
      stay.cleaningFee,
    );
  const adults = data.adults ?? data.guests;
  if (
    !stay ||
    !estimate ||
    data.guests > stay.guests ||
    adults + data.childrenAges.length !== data.guests
  )
    return Response.json(
      { error: "Revisa el alojamiento, las fechas y el número de huéspedes." },
      { status: 400 },
    );
  try {
    await saveBookingRequest(
      {
        ...data,
        adults,
        propertyName: stay.name,
        estimatedTotal: estimate.total,
        currency: "EUR",
        status: "pending",
        createdAt: new Date().toISOString(),
      },
      stay.companyId,
    );
    return Response.json(
      { id: data.id },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "No pudimos guardar tu solicitud. Inténtalo de nuevo." },
      { status: 503 },
    );
  }
}
