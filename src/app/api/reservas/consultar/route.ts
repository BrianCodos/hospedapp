import { readJson } from "@/lib/server/http";
import { z } from "zod";
import { reservationHasExpired } from "@/lib/reservations/access";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID, property } from "@/lib/reservations/config";
import { currentCompany } from "@/lib/server/companies";
import {
  findReservationDocumentByCode,
  isReservationRevoked,
  saveReservationDocument,
} from "@/lib/server/reservation-documents";
import { documentData } from "@/lib/reservations/document-data";
import { reservationQr, reservationUrl } from "@/lib/server/reservation-qr";
import { reservationContacts } from "@/lib/users/contacts";
const schema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/),
});
export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const input = schema.safeParse(await readJson(request).catch(() => null));
  if (!input.success)
    return Response.json(
      { error: "Introduce un número de reserva de 6 dígitos." },
      { status: 400, headers },
    );
  try {
    const company = await currentCompany();
    let data = await findReservationDocumentByCode(input.data.code, company.id);
    if (data === undefined) {
      const seed = (await reservationRepository.list(PROPERTY_ID)).find(
        (r) => r.code === input.data.code,
      );
      if (
        seed &&
        !(await isReservationRevoked(seed.source, seed.id, company.id))
      )
        data = documentData(
          seed,
          reservationContacts([seed])[0],
          seed.initialNotes || "",
        );
    }
    if (!data)
      return Response.json(
        {
          error:
            "No encontramos una reserva con ese número. Revísalo e inténtalo de nuevo.",
        },
        { status: 404, headers },
      );
    const r = data.reservation;
    if (reservationHasExpired(r))
      return Response.json(
        {
          error:
            "Esta reserva ha vencido. Si necesitas ayuda, contacta con Hospedapp.",
        },
        { status: 410, headers },
      );
    const confirmed = r.status === "confirmed" || r.status === "checked_in";
    const reservation = {
      code: r.code,
      unit: r.unit,
      guestName: r.guestName,
      guests: r.guests,
      checkIn: r.checkIn,
      checkOut: r.checkOut,
      status: r.status,
      propertyName: r.lodging?.name || property.name,
      location: r.lodging
        ? `${r.lodging.destination}, ${r.lodging.region}`
        : property.location,
      checkInTime: property.checkInTime,
      checkOutTime: property.checkOutTime,
      arrivalInstructions: null,
    };
    let link: { url: string; qr: string } | undefined;
    if (confirmed) {
      const token = await saveReservationDocument(data, undefined, company.id);
      const origin = new URL(request.url);
      origin.host = request.headers.get("host") || origin.host;
      if (request.headers.get("x-forwarded-proto") === "https")
        origin.protocol = "https:";
      const url = reservationUrl(origin.origin, token);
      link = { url, qr: await reservationQr(url) };
    }
    return Response.json(
      { reservation, ...(confirmed ? { document: data, link } : {}) },
      { headers },
    );
  } catch {
    return Response.json(
      {
        error:
          "No podemos consultar las reservas en este momento. Inténtalo más tarde.",
      },
      { status: 503, headers },
    );
  }
}
